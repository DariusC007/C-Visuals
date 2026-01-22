import { keyboardShortcuts } from '../hooks'

interface ControlBarProps {
  currentStep: number
  totalSteps: number
  isPlaying: boolean
  speed: number
  isFirstStep: boolean
  isLastStep: boolean
  onPlay: () => void
  onPause: () => void
  onNext: () => void
  onPrev: () => void
  onReset: () => void
  onSpeedChange: (speed: number) => void
  className?: string
}

const speeds = [0.5, 1, 1.5, 2]

export function ControlBar({
  currentStep,
  totalSteps,
  isPlaying,
  speed,
  isFirstStep,
  isLastStep,
  onPlay,
  onPause,
  onNext,
  onPrev,
  onReset,
  onSpeedChange,
  className = '',
}: ControlBarProps) {
  const progress = totalSteps > 0 ? ((currentStep + 1) / totalSteps) * 100 : 0

  return (
    <div className={`control-bar ${className}`}>
      {/* Progress bar */}
      <div
        role="progressbar"
        aria-valuenow={currentStep + 1}
        aria-valuemin={1}
        aria-valuemax={totalSteps}
        aria-label={`Progres: pasul ${currentStep + 1} din ${totalSteps}`}
        className="absolute top-0 left-0 right-0 h-1 bg-gray-200"
      >
        <div
          className="h-full bg-primary-500 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
        {/* Left: Step counter */}
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600 font-medium">
            Pasul <span className="font-bold text-gray-900">{currentStep + 1}</span> din{' '}
            <span className="font-bold text-gray-900">{totalSteps}</span>
          </span>
        </div>

        {/* Center: Playback controls */}
        <div className="flex items-center gap-2">
          {/* Reset button */}
          <button
            onClick={onReset}
            aria-label="Resetează lecția (R)"
            title="Resetează (R)"
            className="btn-icon p-2 rounded-lg hover:bg-gray-100 text-gray-600 hover:text-gray-900"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </button>

          {/* Previous step */}
          <button
            onClick={onPrev}
            disabled={isFirstStep}
            aria-label="Pasul anterior (←)"
            aria-disabled={isFirstStep}
            title="Pasul anterior (←)"
            className="btn-icon p-2 rounded-lg hover:bg-gray-100 text-gray-600 hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          {/* Play/Pause button */}
          <button
            onClick={isPlaying ? onPause : onPlay}
            aria-label={isPlaying ? 'Pauză (Space)' : 'Redare (Space)'}
            aria-pressed={isPlaying}
            title={isPlaying ? 'Pauză (Space)' : 'Redare (Space)'}
            className="btn-primary p-3 rounded-full"
          >
            {isPlaying ? (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            ) : (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            )}
          </button>

          {/* Next step */}
          <button
            onClick={onNext}
            disabled={isLastStep}
            aria-label="Pasul următor (→)"
            aria-disabled={isLastStep}
            title="Pasul următor (→)"
            className="btn-icon p-2 rounded-lg hover:bg-gray-100 text-gray-600 hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>

        {/* Right: Speed control */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Viteză:</span>
          <div
            role="radiogroup"
            aria-label="Viteza de redare"
            className="flex bg-gray-100 rounded-lg p-1"
          >
            {speeds.map(s => (
              <button
                key={s}
                role="radio"
                aria-checked={speed === s}
                onClick={() => onSpeedChange(s)}
                className={`
                  px-2 py-1 text-xs font-medium rounded transition-colors
                  ${speed === s
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                  }
                `}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Keyboard shortcuts legend (collapsed by default) */}
      <details className="mt-2 max-w-4xl mx-auto">
        <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700">
          Scurtături tastatură
        </summary>
        <div className="mt-1 flex flex-wrap gap-4 text-xs text-gray-500">
          {keyboardShortcuts.map(({ key, description }) => (
            <span key={key}>
              <kbd className="px-1.5 py-0.5 bg-gray-100 rounded border text-gray-700 font-mono">
                {key}
              </kbd>{' '}
              {description}
            </span>
          ))}
        </div>
      </details>
    </div>
  )
}
