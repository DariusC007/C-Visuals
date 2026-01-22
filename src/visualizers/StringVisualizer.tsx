import { motion, AnimatePresence } from 'framer-motion'
import { prefersReducedMotion } from '../utils'

interface StringVisualizerProps {
  name: string
  value: string
  activeIndex?: number
  changedIndices?: number[]
  showIndices?: boolean
  showNullTerminator?: boolean
  className?: string
}

export function StringVisualizer({
  name,
  value,
  activeIndex,
  changedIndices = [],
  showIndices = true,
  showNullTerminator = true,
  className = '',
}: StringVisualizerProps) {
  const reducedMotion = prefersReducedMotion()

  // Convert string to array of characters
  const chars = value.split('')
  if (showNullTerminator) {
    chars.push('\\0')
  }

  const ariaLabel = `Șir de caractere ${name} cu ${value.length} caractere${
    activeIndex !== undefined ? `, indexul ${activeIndex} activ` : ''
  }`

  return (
    <div
      role="list"
      aria-label={ariaLabel}
      className={`flex flex-col gap-2 ${className}`}
    >
      {/* String name */}
      <div className="flex items-center gap-2">
        <span className="font-mono font-semibold text-gray-900">{name}</span>
        <span className="text-sm text-gray-500">= "{value}"</span>
      </div>

      {/* Character cells */}
      <div className="flex flex-wrap gap-1">
        <AnimatePresence mode="popLayout">
          {chars.map((char, index) => {
            const isActive = index === activeIndex
            const isChanged = changedIndices.includes(index)
            const isNullTerminator = char === '\\0'

            return (
              <motion.div
                key={index}
                role="listitem"
                aria-current={isActive ? 'true' : undefined}
                aria-label={
                  isNullTerminator
                    ? 'terminator null'
                    : `caracter ${char} la indexul ${index}`
                }
                className="flex flex-col items-center"
                layout={!reducedMotion}
                initial={reducedMotion ? false : { scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={reducedMotion ? undefined : { scale: 0.8, opacity: 0 }}
              >
                {/* Character cell */}
                <motion.div
                  className={`
                    w-10 h-12 flex items-center justify-center
                    border-2 rounded-lg font-mono text-lg
                    transition-colors duration-200
                    ${isNullTerminator
                      ? 'border-gray-400 bg-gray-100 border-dashed'
                      : isActive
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
                  {isNullTerminator ? (
                    <span className="text-gray-500 text-sm font-bold">∅</span>
                  ) : (
                    <span
                      className={`font-bold ${
                        isActive ? 'text-primary-700' : 'text-gray-800'
                      }`}
                    >
                      '{char}'
                    </span>
                  )}
                </motion.div>

                {/* Index label */}
                {showIndices && (
                  <span
                    className={`
                      text-xs mt-1 font-mono
                      ${isActive ? 'text-primary-600 font-bold' : 'text-gray-500'}
                      ${isNullTerminator ? 'text-gray-400' : ''}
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
        {activeIndex !== undefined && activeIndex < chars.length && (
          <>
            Caracter la indexul {activeIndex}:{' '}
            {chars[activeIndex] === '\\0' ? 'terminator null' : chars[activeIndex]}
          </>
        )}
      </div>
    </div>
  )
}
