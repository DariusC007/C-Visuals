import { motion } from 'framer-motion'
import type { MemoryType } from '../schemas'
import { prefersReducedMotion } from '../utils'

interface VariableCellProps {
  name: string
  type: MemoryType
  value: number | string | null
  isActive?: boolean
  isChanged?: boolean
  className?: string
}

// Type labels in Romanian
const typeLabels: Record<MemoryType, string> = {
  int: 'întreg',
  float: 'real',
  char: 'caracter',
  bool: 'boolean',
  'int[]': 'vector int',
  'float[]': 'vector real',
  'char[]': 'vector char',
  'int[][]': 'matrice',
  string: 'șir',
}

// Type badge colors
const typeColors: Record<MemoryType, string> = {
  int: 'bg-blue-100 text-blue-700',
  float: 'bg-purple-100 text-purple-700',
  char: 'bg-green-100 text-green-700',
  bool: 'bg-pink-100 text-pink-700',
  'int[]': 'bg-orange-100 text-orange-700',
  'float[]': 'bg-orange-100 text-orange-700',
  'char[]': 'bg-orange-100 text-orange-700',
  'int[][]': 'bg-cyan-100 text-cyan-700',
  string: 'bg-yellow-100 text-yellow-700',
}

export function VariableCell({
  name,
  type,
  value,
  isActive = false,
  isChanged = false,
  className = '',
}: VariableCellProps) {
  const reducedMotion = prefersReducedMotion()

  // Format value for display
  // Check if char value already has quotes (from lesson data)
  const displayValue = value === null ? 'nedefinit' : 
    type === 'char' ? (typeof value === 'string' && value.startsWith("'") && value.endsWith("'") ? value : `'${value}'`) : 
    String(value)

  const ariaLabel = `${name} de tip ${typeLabels[type]} egal cu ${displayValue}`

  return (
    <motion.div
      role="status"
      aria-label={ariaLabel}
      className={`
        memory-cell inline-flex flex-col items-center gap-2 p-4 min-w-[80px]
        ${isActive ? 'active ring-2 ring-primary-400 border-primary-500' : 'border-gray-300'}
        ${isChanged && !reducedMotion ? 'animate-pulse-highlight' : ''}
        ${className}
      `}
      initial={false}
      animate={
        isChanged && !reducedMotion
          ? { scale: [1, 1.05, 1] }
          : { scale: 1 }
      }
      transition={{ duration: 0.3 }}
    >
      {/* Variable name */}
      <span className="font-mono font-semibold text-gray-900">{name}</span>

      {/* Value box */}
      <div
        className={`
          px-4 py-2 rounded-md font-mono text-lg font-bold
          ${isActive ? 'bg-primary-100 text-primary-800' : 'bg-gray-100 text-gray-800'}
          transition-colors duration-200
        `}
      >
        {displayValue}
      </div>

      {/* Type badge */}
      <span
        className={`text-xs px-2 py-0.5 rounded-full ${typeColors[type]}`}
        aria-hidden="true"
      >
        {typeLabels[type]}
      </span>

      {/* Active indicator (non-color) */}
      {isActive && (
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-primary-500 rounded-full" aria-hidden="true">
          <span className="sr-only">activ</span>
        </span>
      )}
    </motion.div>
  )
}
