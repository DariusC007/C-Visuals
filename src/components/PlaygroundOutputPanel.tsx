import { useState, useRef, useEffect } from 'react'
import type { ExecutionState, InputRequest } from '../interpreter'

interface PlaygroundOutputPanelProps {
  state: ExecutionState | null
  inputRequest: InputRequest | null
  onProvideInput: (value: string) => void
  className?: string
}

export function PlaygroundOutputPanel({
  state,
  inputRequest,
  onProvideInput,
  className = '',
}: PlaygroundOutputPanelProps) {
  const [inputValue, setInputValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const outputRef = useRef<HTMLDivElement>(null)

  // Focus input when input is requested
  useEffect(() => {
    if (inputRequest && inputRef.current) {
      inputRef.current.focus()
    }
  }, [inputRequest])

  // Auto-scroll to bottom
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight
    }
  }, [state?.output])

  const handleSubmitInput = (e: React.FormEvent) => {
    e.preventDefault()
    if (inputValue.trim()) {
      onProvideInput(inputValue.trim())
      setInputValue('')
    }
  }

  const output = state?.output || ''

  return (
    <div className={`bg-gray-900 rounded-lg overflow-hidden flex flex-col ${className}`}>
      {/* Terminal header */}
      <div className="flex items-center gap-2 px-4 py-2 bg-gray-800 border-b border-gray-700">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
        </div>
        <span className="text-xs text-gray-400 font-mono ml-2">Output (cout/cin)</span>
      </div>

      {/* Output area */}
      <div
        ref={outputRef}
        className="flex-1 p-4 font-mono text-sm text-gray-100 overflow-y-auto min-h-[120px] max-h-[200px] whitespace-pre-wrap"
      >
        {output || <span className="text-gray-500 italic">Programul nu a afișat încă nimic...</span>}
        
        {/* Input prompt */}
        {inputRequest && (
          <span className="text-green-400 animate-pulse">▌</span>
        )}
      </div>

      {/* Input area (when input is requested) */}
      {inputRequest && (
        <form
          onSubmit={handleSubmitInput}
          className="flex items-center gap-2 px-4 py-3 bg-gray-800 border-t border-gray-700"
        >
          <span className="text-green-400 font-mono text-sm">
            {inputRequest.isArray
              ? `${inputRequest.target}[${inputRequest.index}]`
              : inputRequest.target}{' '}
            &gt;
          </span>
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            placeholder="Introdu o valoare..."
            className="flex-1 bg-gray-700 text-white font-mono text-sm px-3 py-1.5 rounded border border-gray-600 focus:border-primary-500 focus:outline-none"
            aria-label={`Introduceți valoarea pentru ${inputRequest.target}`}
          />
          <button
            type="submit"
            className="btn btn-primary text-sm px-4 py-1.5"
            disabled={!inputValue.trim()}
          >
            Enter
          </button>
        </form>
      )}
    </div>
  )
}
