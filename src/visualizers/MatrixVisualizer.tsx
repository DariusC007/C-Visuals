import { motion } from 'framer-motion'
import { prefersReducedMotion } from '../utils'

interface MatrixVisualizerProps {
  name: string
  values: (number | string | null)[][]
  activeCell?: [number, number]
  changedCells?: [number, number][]
  showIndices?: boolean
  className?: string
}

export function MatrixVisualizer({
  name,
  values,
  activeCell,
  changedCells = [],
  showIndices = true,
  className = '',
}: MatrixVisualizerProps) {
  const reducedMotion = prefersReducedMotion()
  const rows = values.length
  const cols = values[0]?.length || 0

  const isCellActive = (row: number, col: number) =>
    activeCell?.[0] === row && activeCell?.[1] === col

  const isCellChanged = (row: number, col: number) =>
    changedCells.some(([r, c]) => r === row && c === col)

  const ariaLabel = `Matrice ${name} cu ${rows} linii și ${cols} coloane${
    activeCell ? `, elementul la linia ${activeCell[0]}, coloana ${activeCell[1]} activ` : ''
  }`

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {/* Matrix name */}
      <div className="flex items-center gap-2">
        <span className="font-mono font-semibold text-gray-900">{name}</span>
        <span className="text-sm text-gray-500">
          [{rows}][{cols}]
        </span>
      </div>

      {/* Matrix table */}
      <div
        role="table"
        aria-label={ariaLabel}
        className="inline-block"
      >
        {/* Column headers */}
        {showIndices && (
          <div role="row" className="flex">
            <div className="w-8" /> {/* Spacer for row headers */}
            {Array.from({ length: cols }).map((_, col) => (
              <div
                key={col}
                role="columnheader"
                className={`
                  w-12 text-center text-xs font-mono py-1
                  ${activeCell?.[1] === col ? 'text-primary-600 font-bold' : 'text-gray-500'}
                `}
              >
                [j={col}]
              </div>
            ))}
          </div>
        )}

        {/* Rows */}
        {values.map((row, rowIndex) => (
          <div key={rowIndex} role="row" className="flex items-center">
            {/* Row header */}
            {showIndices && (
              <div
                role="rowheader"
                className={`
                  w-8 text-xs font-mono text-right pr-2
                  ${activeCell?.[0] === rowIndex ? 'text-primary-600 font-bold' : 'text-gray-500'}
                `}
              >
                [i={rowIndex}]
              </div>
            )}

            {/* Cells */}
            {row.map((value, colIndex) => {
              const isActive = isCellActive(rowIndex, colIndex)
              const isChanged = isCellChanged(rowIndex, colIndex)

              return (
                <motion.div
                  key={colIndex}
                  role="cell"
                  aria-current={isActive ? 'true' : undefined}
                  className={`
                    w-12 h-12 flex items-center justify-center
                    border font-mono font-bold
                    transition-colors duration-200
                    ${rowIndex === 0 ? 'border-t-2' : 'border-t'}
                    ${colIndex === 0 ? 'border-l-2' : 'border-l'}
                    ${rowIndex === rows - 1 ? 'border-b-2' : ''}
                    ${colIndex === cols - 1 ? 'border-r-2' : ''}
                    ${isActive
                      ? 'border-primary-500 bg-primary-100 ring-2 ring-primary-300 z-10'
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
              )
            })}
          </div>
        ))}
      </div>

      {/* Screen reader status */}
      <div role="status" aria-live="polite" className="sr-only">
        {activeCell && (
          <>
            Element la linia {activeCell[0]}, coloana {activeCell[1]} cu valoarea{' '}
            {values[activeCell[0]]?.[activeCell[1]] === null
              ? 'nedefinită'
              : values[activeCell[0]]?.[activeCell[1]]}
          </>
        )}
      </div>
    </div>
  )
}
