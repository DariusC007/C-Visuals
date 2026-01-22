import type { PlaygroundStatus } from '../hooks/usePlayground'

interface PlaygroundControlsProps {
  status: PlaygroundStatus
  onRun: () => void
  onStep: () => void
  onPause: () => void
  onResume: () => void
  onReset: () => void
  speed: number
  onSpeedChange: (speed: number) => void
  canStep: boolean
  stateCount: number
  currentStateIndex: number
  onGoToState: (index: number) => void
}

export function PlaygroundControls({
  status,
  onRun,
  onStep,
  onPause,
  onResume,
  onReset,
  speed,
  onSpeedChange,
  canStep,
  stateCount,
  currentStateIndex,
  onGoToState,
}: PlaygroundControlsProps) {
  const isRunning = status === 'running'
  const isPaused = status === 'paused'
  const isIdle = status === 'idle'
  const isFinished = status === 'finished'
  const isError = status === 'error'
  const isWaitingInput = status === 'waiting-input'

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
      {/* Main controls */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Run / Pause / Resume */}
        {isIdle || isError ? (
          <button
            onClick={onRun}
            className="btn btn-primary flex items-center gap-2"
            title="Rulează programul (F5)"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            Rulează
          </button>
        ) : isRunning ? (
          <button
            onClick={onPause}
            className="btn btn-secondary flex items-center gap-2"
            title="Pauză (F6)"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
            </svg>
            Pauză
          </button>
        ) : isPaused ? (
          <button
            onClick={onResume}
            className="btn btn-primary flex items-center gap-2"
            title="Continuă (F5)"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            Continuă
          </button>
        ) : null}

        {/* Step */}
        <button
          onClick={onStep}
          disabled={!canStep || isRunning || isWaitingInput}
          className="btn btn-secondary flex items-center gap-2"
          title="Un pas (F10)"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 5l7 7-7 7M5 5l7 7-7 7"
            />
          </svg>
          Pas
        </button>

        {/* Reset */}
        <button
          onClick={onReset}
          disabled={isIdle}
          className="btn btn-secondary flex items-center gap-2"
          title="Resetează (F4)"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Reset
        </button>

        {/* Status indicator */}
        <div className="ml-auto flex items-center gap-2">
          <div
            className={`w-3 h-3 rounded-full ${
              isRunning
                ? 'bg-green-500 animate-pulse'
                : isPaused
                ? 'bg-yellow-500'
                : isWaitingInput
                ? 'bg-blue-500 animate-pulse'
                : isFinished
                ? 'bg-green-500'
                : isError
                ? 'bg-red-500'
                : 'bg-gray-400'
            }`}
          />
          <span className="text-sm text-gray-600">
            {isRunning
              ? 'În execuție...'
              : isPaused
              ? 'În pauză'
              : isWaitingInput
              ? 'Așteaptă input'
              : isFinished
              ? 'Terminat'
              : isError
              ? 'Eroare'
              : 'Gata de rulare'}
          </span>
        </div>
      </div>

      {/* Speed control */}
      <div className="flex items-center gap-4">
        <label className="text-sm text-gray-600 whitespace-nowrap">Viteză:</label>
        <input
          type="range"
          min={0.5}
          max={5}
          step={0.5}
          value={speed}
          onChange={e => onSpeedChange(parseFloat(e.target.value))}
          className="flex-1 accent-primary-600"
        />
        <span className="text-sm text-gray-700 w-16">{speed}x</span>
      </div>

      {/* Timeline scrubber (when there are states) */}
      {stateCount > 1 && (
        <div className="flex items-center gap-4">
          <label className="text-sm text-gray-600 whitespace-nowrap">
            Pas {currentStateIndex + 1} / {stateCount}:
          </label>
          <input
            type="range"
            min={0}
            max={stateCount - 1}
            value={currentStateIndex}
            onChange={e => onGoToState(parseInt(e.target.value))}
            className="flex-1 accent-primary-600"
            disabled={isRunning}
          />
        </div>
      )}
    </div>
  )
}
