import { motion, AnimatePresence } from 'framer-motion'
import { prefersReducedMotion } from '../utils'

interface ArrayVisualizerProps {
  name: string
  values: (number | string | null)[]
  activeIndex?: number
  changedIndices?: number[]
  pointerIndex?: number
  pointerLabel?: string
  showIndices?: boolean
  className?: string
}

export function ArrayVisualizer({
  name,
  values,
  activeIndex,
  changedIndices = [],
  pointerIndex,
  pointerLabel = 'i',
  showIndices = true,
  className = '',
}: ArrayVisualizerProps) {
  const reducedMotion = prefersReducedMotion()

  const ariaLabel = `Vector ${name} cu ${values.length} elemente${
    activeIndex !== undefined ? `, indexul ${activeIndex} activ` : ''
  }`

  return (
    <div
      role="list"
      aria-label={ariaLabel}
      className={`flex flex-col gap-2 ${className}`}
    >
      {/* Array name */}
      <div className="flex items-center gap-2">
        <span className="font-mono font-semibold text-gray-900">{name}</span>
        <span className="text-sm text-gray-500">[{values.length}]</span>
      </div>

      {/* Cells container */}
      <div className="flex flex-wrap gap-1 items-end">
        <AnimatePresence mode="popLayout">
          {values.map((value, index) => {
            const isActive = index === activeIndex
            const isChanged = changedIndices.includes(index)
            const hasPointer = index === pointerIndex

            return (
              <motion.div
                key={index}
                role="listitem"
                aria-current={isActive ? 'true' : undefined}
                className="flex flex-col items-center"
                layout={!reducedMotion}
                initial={reducedMotion ? false : { scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={reducedMotion ? undefined : { scale: 0.8, opacity: 0 }}
              >
                {/* Pointer arrow */}
                {hasPointer && (
                  <motion.div
                    className="flex flex-col items-center mb-1"
                    initial={reducedMotion ? false : { y: -10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                  >
                    <span className="text-xs font-mono text-primary-600 font-bold">
                      {pointerLabel}
                    </span>
                    <svg
                      width="12"
                      height="8"
                      viewBox="0 0 12 8"
                      className="text-primary-500"
                      aria-hidden="true"
                    >
                      <path
                        d="M6 8L0 0h12L6 8z"
                        fill="currentColor"
                      />
                    </svg>
                  </motion.div>
                )}

                {/* Cell */}
                <motion.div
                  className={`
                    w-12 h-12 flex items-center justify-center
                    border-2 rounded-lg font-mono font-bold
                    transition-colors duration-200
                    ${isActive
                      ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-200'
                      : 'border-gray-300 bg-white'
                    }
                    ${isChanged && !reducedMotion ? 'animate-pulse-highlight' : ''}
                  `}
                  animate={
                    isChanged && !reducedMotion
                      ? { scale: [1, 1.1, 1] }
                      : { scale: 1 }
                  }
                  transition={{ duration: 0.3 }}
                >
                  {value === null ? (
                    <span className="text-gray-400 text-sm">?</span>
                  ) : (
                    <span className={isActive ? 'text-primary-700' : 'text-gray-800'}>
                      {value}
                    </span>
                  )}
                </motion.div>

                {/* Index label */}
                {showIndices && (
                  <span
                    className={`
                      text-xs mt-1 font-mono
                      ${isActive ? 'text-primary-600 font-bold' : 'text-gray-500'}
                    `}
                    aria-hidden="true"
                  >
                    [{index}]
                  </span>
                )}
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Screen reader status */}
      <div role="status" aria-live="polite" className="sr-only">
        {activeIndex !== undefined && (
          <>
            Element la indexul {activeIndex} cu valoarea{' '}
            {values[activeIndex] === null ? 'nedefinită' : values[activeIndex]}
          </>
        )}
      </div>
    </div>
  )
}
