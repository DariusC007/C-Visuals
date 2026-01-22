import type { ExecutionState } from '../interpreter'
import type { PlaygroundError } from '../hooks/usePlayground'

interface PlaygroundExplanationPanelProps {
  state: ExecutionState | null
  error: PlaygroundError | null
  className?: string
}

export function PlaygroundExplanationPanel({
  state,
  error,
  className = '',
}: PlaygroundExplanationPanelProps) {
  if (error) {
    return (
      <div
        className={`bg-error-50 border border-error-200 rounded-lg p-4 ${className}`}
        role="alert"
        aria-live="assertive"
      >
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-error-100 rounded-full flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-error-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-error-800">Eroare la linia {error.line}</h3>
            <p className="text-error-700 mt-1">{error.message}</p>
          </div>
        </div>
      </div>
    )
  }

  if (!state) {
    return (
      <div className={`bg-gray-50 border border-gray-200 rounded-lg p-4 ${className}`}>
        <p className="text-gray-600 text-center">
          Apasă <strong>Rulează</strong> sau <strong>Pas</strong> pentru a începe execuția.
        </p>
      </div>
    )
  }

  if (state.finished) {
    return (
      <div
        className={`bg-success-50 border border-success-200 rounded-lg p-4 ${className}`}
        aria-live="polite"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-success-100 rounded-full flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-success-800">Programul s-a terminat cu succes!</h3>
            <p className="text-success-700 text-sm mt-1">
              Execuția s-a încheiat în {state.stepIndex} pași.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`bg-primary-50 border border-primary-200 rounded-lg p-4 ${className}`}
      aria-live="polite"
    >
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-primary-600 font-bold text-sm">{state.stepIndex}</span>
        </div>
        <div>
          <h3 className="font-semibold text-primary-800">
            Linia {state.currentLine}
          </h3>
          <p className="text-primary-700 mt-1">{state.explanation}</p>
        </div>
      </div>
    </div>
  )
}
