import { useReducer, useCallback, useEffect, useRef } from 'react'
import type { Lesson, MemoryItem } from '../schemas'

// Visualization state
interface VisualizationState {
  currentStep: number
  isPlaying: boolean
  speed: number
}

// Actions
type VisualizationAction =
  | { type: 'NEXT_STEP' }
  | { type: 'PREV_STEP' }
  | { type: 'GO_TO_STEP'; step: number }
  | { type: 'RESET' }
  | { type: 'TOGGLE_PLAY' }
  | { type: 'SET_PLAYING'; isPlaying: boolean }
  | { type: 'SET_SPEED'; speed: number }

function createInitialState(initialSpeed: number): VisualizationState {
  return {
    currentStep: 0,
    isPlaying: false,
    speed: initialSpeed,
  }
}

function visualizationReducer(
  state: VisualizationState,
  action: VisualizationAction,
  totalSteps: number
): VisualizationState {
  switch (action.type) {
    case 'NEXT_STEP': {
      const nextStep = Math.min(state.currentStep + 1, totalSteps - 1)
      if (nextStep === state.currentStep) return state
      return {
        ...state,
        currentStep: nextStep,
      }
    }

    case 'PREV_STEP': {
      const prevStep = Math.max(state.currentStep - 1, 0)
      if (prevStep === state.currentStep) return state
      return {
        ...state,
        currentStep: prevStep,
      }
    }

    case 'GO_TO_STEP': {
      const step = Math.max(0, Math.min(action.step, totalSteps - 1))
      if (step === state.currentStep) return state
      return {
        ...state,
        currentStep: step,
      }
    }

    case 'RESET':
      return {
        ...state,
        currentStep: 0,
        isPlaying: false,
      }

    case 'TOGGLE_PLAY':
      return {
        ...state,
        isPlaying: !state.isPlaying,
      }

    case 'SET_PLAYING':
      return {
        ...state,
        isPlaying: action.isPlaying,
      }

    case 'SET_SPEED':
      return {
        ...state,
        speed: action.speed,
      }

    default:
      return state
  }
}

export interface UseVisualizationOptions {
  initialSpeed?: number
  onStepChange?: (step: number) => void
  onComplete?: () => void
}

export function useVisualization(lesson: Lesson | null, options: UseVisualizationOptions = {}) {
  const { initialSpeed = 1, onStepChange, onComplete } = options

  const totalStepsRef = useRef(lesson?.steps.length ?? 0)

  // Update ref in effect to avoid updating during render
  useEffect(() => {
    totalStepsRef.current = lesson?.steps.length ?? 0
  }, [lesson?.steps.length])

  // Stable reducer that references totalStepsRef
  const reducerRef = useRef(
    (state: VisualizationState, action: VisualizationAction) =>
      visualizationReducer(state, action, totalStepsRef.current)
  )

  const [state, dispatch] = useReducer(
    reducerRef.current,
    initialSpeed,
    createInitialState
  )

  // Reset when lesson changes
  useEffect(() => {
    if (lesson) {
      dispatch({ type: 'RESET' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson?.id, lesson?.version])

  // Handle auto-play
  useEffect(() => {
    if (!state.isPlaying || !lesson) return

    const interval = setInterval(() => {
      if (state.currentStep >= lesson.steps.length - 1) {
        dispatch({ type: 'SET_PLAYING', isPlaying: false })
        onComplete?.()
      } else {
        dispatch({ type: 'NEXT_STEP' })
      }
    }, 1000 / state.speed)

    return () => clearInterval(interval)
  }, [state.isPlaying, state.currentStep, state.speed, lesson, onComplete])

  // Notify on step change
  useEffect(() => {
    onStepChange?.(state.currentStep)
  }, [state.currentStep, onStepChange])

  // Control methods
  const nextStep = useCallback(() => {
    dispatch({ type: 'NEXT_STEP' })
  }, [])

  const prevStep = useCallback(() => {
    dispatch({ type: 'PREV_STEP' })
  }, [])

  const goToStep = useCallback((step: number) => {
    dispatch({ type: 'GO_TO_STEP', step })
  }, [])

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' })
  }, [])

  const togglePlay = useCallback(() => {
    dispatch({ type: 'TOGGLE_PLAY' })
  }, [])

  const play = useCallback(() => {
    dispatch({ type: 'SET_PLAYING', isPlaying: true })
  }, [])

  const pause = useCallback(() => {
    dispatch({ type: 'SET_PLAYING', isPlaying: false })
  }, [])

  const setSpeed = useCallback((speed: number) => {
    dispatch({ type: 'SET_SPEED', speed })
  }, [])

  // Derived values from current step
  const currentStepData = lesson?.steps[state.currentStep] ?? null
  const totalSteps = lesson?.steps.length ?? 0
  const isFirstStep = state.currentStep === 0
  const isLastStep = state.currentStep >= totalSteps - 1
  const progress = totalSteps > 0 ? ((state.currentStep + 1) / totalSteps) * 100 : 0

  // Current memory state from the step's memory array
  const memoryState: MemoryItem[] = currentStepData?.memory ?? []

  return {
    // State
    currentStep: state.currentStep,
    memoryState,
    isPlaying: state.isPlaying,
    speed: state.speed,

    // Derived
    currentStepData,
    totalSteps,
    isFirstStep,
    isLastStep,
    progress,
    highlightedLine: currentStepData?.lineNumber ?? 1,
    explanation: currentStepData?.explanation ?? '',
    output: currentStepData?.output ?? '',

    // Controls
    nextStep,
    prevStep,
    goToStep,
    reset,
    togglePlay,
    play,
    pause,
    setSpeed,
  }
}
