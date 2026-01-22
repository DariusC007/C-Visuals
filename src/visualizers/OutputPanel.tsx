import { useMemo } from 'react'
import type { Step } from '../schemas'

interface OutputPanelProps {
  steps: Step[]
  currentStep: number
  className?: string
}

export function OutputPanel({ steps, currentStep, className = '' }: OutputPanelProps) {
  // Collect all outputs up to and including current step
  const outputs = useMemo(() => {
    const result: { stepIndex: number; text: string }[] = []
    
    for (let i = 0; i <= currentStep && i < steps.length; i++) {
      const step = steps[i]
      if (step.output) {
        result.push({ stepIndex: i, text: step.output })
      }
    }
    
    return result
  }, [steps, currentStep])

  return (
    <div
      role="region"
      aria-label="Ieșire program (cout)"
      aria-live="polite"
      className={`bg-gray-900 rounded-lg overflow-hidden ${className}`}
    >
      {/* Terminal header */}
      <div className="flex items-center gap-2 px-4 py-2 bg-gray-800 border-b border-gray-700">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
        </div>
        <span className="text-xs text-gray-400 font-mono ml-2">Output (cout)</span>
      </div>

      {/* Terminal content */}
      <div className="p-4 min-h-[120px] max-h-[300px] overflow-y-auto font-mono text-sm">
        {outputs.length === 0 ? (
          <p className="text-gray-500 italic">
            Nicio ieșire încă...
          </p>
        ) : (
          <div className="space-y-1">
            {outputs.map((output, index) => (
              <div
                key={`${output.stepIndex}-${index}`}
                className={`transition-all duration-300 ${
                  output.stepIndex === currentStep
                    ? 'text-green-400'
                    : 'text-gray-300'
                }`}
              >
                <span className="text-gray-600 select-none mr-2">{'>'}</span>
                <span className="whitespace-pre-wrap">{output.text}</span>
              </div>
            ))}
            {/* Blinking cursor */}
            <span className="inline-block w-2 h-4 bg-green-400 animate-pulse ml-4"></span>
          </div>
        )}
      </div>
    </div>
  )
}
