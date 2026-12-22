import { useState, useCallback, useRef, useEffect } from 'react'
import { compile, isInputRequest } from '../interpreter'
import type { ExecutionState, InterpreterError, InputRequest } from '../interpreter'

export type PlaygroundStatus = 'idle' | 'running' | 'paused' | 'waiting-input' | 'finished' | 'error'

export interface PlaygroundError {
  message: string
  line: number
}

const DEFAULT_CODE = `#include <iostream>
using namespace std;

int main() {
    int n;
    cout << "Introdu un numar: ";
    cin >> n;
    
    int suma = 0;
    for (int i = 1; i <= n; i++) {
        suma += i;
    }
    
    cout << "Suma de la 1 la " << n << " este: " << suma << endl;
    
    return 0;
}
`

const STORAGE_KEY = 'bacVisual_playground_code'

export function usePlayground() {
  // Code state
  const [code, setCode] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved || DEFAULT_CODE
    } catch {
      return DEFAULT_CODE
    }
  })

  // Execution state
  const [status, setStatus] = useState<PlaygroundStatus>('idle')
  const [states, setStates] = useState<ExecutionState[]>([])
  const [currentStateIndex, setCurrentStateIndex] = useState(0)
  const [error, setError] = useState<PlaygroundError | null>(null)
  const [inputRequest, setInputRequest] = useState<InputRequest | null>(null)
  const [speed, setSpeed] = useState(1) // steps per second

  // Refs for async execution
  const executorRef = useRef<AsyncGenerator<ExecutionState | InputRequest, void, unknown> | null>(null)
  const runningRef = useRef(false)
  const inputResolverRef = useRef<((value: number | string) => void) | null>(null)

  // Save code to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, code)
    } catch {
      // Ignore storage errors
    }
  }, [code])

  // Current state
  const currentState = states[currentStateIndex] || null

  // Compile and prepare for execution
  const compileCode = useCallback(() => {
    setError(null)
    setStates([])
    setCurrentStateIndex(0)
    setInputRequest(null)
    executorRef.current = null

    const result = compile(code)

    if (!result.success || !result.interpreter) {
      const firstError = result.errors[0]
      setError({
        message: firstError?.message || 'Eroare de compilare necunoscută',
        line: firstError?.line || 1,
      })
      setStatus('error')
      return null
    }

    return result.interpreter
  }, [code])

  // Execute one step
  const executeStep = useCallback(async (): Promise<boolean> => {
    if (!executorRef.current) return false

    try {
      const result = await executorRef.current.next()

      if (result.done) {
        setStatus('finished')
        return false
      }

      const state = result.value

      if (isInputRequest(state)) {
        setInputRequest(state)
        setStatus('waiting-input')
        return false
      }

      // Add state and update index to point to the new state
      setStates(prev => {
        const newStates = [...prev, state]
        setCurrentStateIndex(newStates.length - 1)
        return newStates
      })

      if (state.finished) {
        setStatus('finished')
        return false
      }

      return true
    } catch (err) {
      const interpreterError = err as InterpreterError
      setError({
        message: interpreterError.message || 'Eroare de execuție',
        line: interpreterError.line || 1,
      })
      setStatus('error')
      return false
    }
  }, [])

  // Start execution
  const run = useCallback(async () => {
    const interpreter = compileCode()
    if (!interpreter) return

    executorRef.current = interpreter.execute()
    setStatus('running')
    runningRef.current = true

    // Run until paused, waiting for input, or finished
    while (runningRef.current) {
      const canContinue = await executeStep()
      if (!canContinue) break
      await new Promise(resolve => setTimeout(resolve, 1000 / speed))
    }
  }, [compileCode, executeStep, speed])

  // Step once
  const step = useCallback(async () => {
    if (status === 'idle' || status === 'error') {
      const interpreter = compileCode()
      if (!interpreter) return

      executorRef.current = interpreter.execute()
      setStatus('paused')
    }

    runningRef.current = false
    // When it returns false, executeStep has already set the final status
    const canContinue = await executeStep()
    if (canContinue) setStatus('paused')
  }, [status, compileCode, executeStep])

  // Pause execution
  const pause = useCallback(() => {
    runningRef.current = false
    if (status === 'running') {
      setStatus('paused')
    }
  }, [status])

  // Resume execution
  const resume = useCallback(async () => {
    if (status !== 'paused') return

    setStatus('running')
    runningRef.current = true

    while (runningRef.current) {
      const canContinue = await executeStep()
      if (!canContinue) break
      await new Promise(resolve => setTimeout(resolve, 1000 / speed))
    }
  }, [status, executeStep, speed])

  // Reset to initial state
  const reset = useCallback(() => {
    runningRef.current = false
    executorRef.current = null
    inputResolverRef.current = null
    setStatus('idle')
    setStates([])
    setCurrentStateIndex(0)
    setError(null)
    setInputRequest(null)
  }, [])

  // Provide input
  const provideInput = useCallback(async (value: string) => {
    if (!inputRequest || !executorRef.current) return

    // Parse input value
    let parsedValue: number | string
    const numValue = parseFloat(value)
    if (!isNaN(numValue) && value.trim() !== '') {
      parsedValue = Math.floor(numValue)
    } else {
      parsedValue = value
    }

    setInputRequest(null)

    // Send value to generator
    try {
      const result = await executorRef.current.next(parsedValue)

      if (result.done) {
        setStatus('finished')
        return
      }

      const state = result.value

      if (isInputRequest(state)) {
        setInputRequest(state)
        setStatus('waiting-input')
        return
      }

      // Add state and update index to point to the new state
      setStates(prev => {
        const newStates = [...prev, state]
        setCurrentStateIndex(newStates.length - 1)
        return newStates
      })

      if (state.finished) {
        setStatus('finished')
        return
      }

      // Continue running if was running before input
      if (runningRef.current) {
        setStatus('running')
        while (runningRef.current) {
          const canContinue = await executeStep()
          if (!canContinue) break
          await new Promise(resolve => setTimeout(resolve, 1000 / speed))
        }
      } else {
        setStatus('paused')
      }
    } catch (err) {
      const interpreterError = err as InterpreterError
      setError({
        message: interpreterError.message || 'Eroare de execuție',
        line: interpreterError.line || 1,
      })
      setStatus('error')
    }
  }, [inputRequest, executeStep, speed])

  // Go to a specific state (for scrubbing through history)
  const goToState = useCallback((index: number) => {
    if (index >= 0 && index < states.length) {
      setCurrentStateIndex(index)
    }
  }, [states.length])

  // Reset code to default
  const resetCode = useCallback(() => {
    setCode(DEFAULT_CODE)
    reset()
  }, [reset])

  return {
    // Code
    code,
    setCode,
    resetCode,

    // Execution state
    status,
    currentState,
    states,
    currentStateIndex,
    error,
    inputRequest,

    // Controls
    run,
    step,
    pause,
    resume,
    reset,
    provideInput,
    goToState,

    // Settings
    speed,
    setSpeed,
  }
}
