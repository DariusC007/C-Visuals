import type { MemoryItem } from '../schemas'
import { VariableCell } from './VariableCell'
import { ArrayVisualizer } from './ArrayVisualizer'
import { MatrixVisualizer } from './MatrixVisualizer'
import { StringVisualizer } from './StringVisualizer'

interface MemoryPanelProps {
  memoryState: MemoryItem[]
  activeVariables?: string[]
  changedVariables?: string[]
  className?: string
}

export function MemoryPanel({
  memoryState,
  activeVariables = [],
  changedVariables = [],
  className = '',
}: MemoryPanelProps) {
  if (memoryState.length === 0) {
    return (
      <div
        role="region"
        aria-label="Memoria programului"
        className={`p-4 bg-gray-50 rounded-lg ${className}`}
      >
        <p className="text-gray-500 text-center italic">
          Nu există variabile în memorie
        </p>
      </div>
    )
  }

  // Convert array to entries format for compatibility
  const entries: [string, MemoryItem][] = memoryState.map(item => [item.name, item])

  // Group by type for better organization
  const primitives = entries.filter(
    ([, item]) => ['int', 'float', 'char', 'bool'].includes(item.type)
  )
  // Arrays must have actual array values, not strings
  const arrays = entries.filter(
    ([, item]) => ['int[]', 'float[]', 'char[]'].includes(item.type) && Array.isArray(item.value)
  )
  // char[] with string values should be displayed as simple variables
  const charArraysAsStrings = entries.filter(
    ([, item]) => item.type === 'char[]' && !Array.isArray(item.value)
  )
  const matrices = entries.filter(([, item]) => item.type === 'int[][]')
  const strings = entries.filter(([, item]) => item.type === 'string')

  return (
    <div
      role="region"
      aria-label="Memoria programului"
      className={`p-4 bg-gray-50 rounded-lg space-y-6 ${className}`}
    >
      {/* Primitive variables */}
      {primitives.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Variabile</h3>
          <div className="flex flex-wrap gap-4">
            {primitives.map(([name, item]) => (
              <VariableCell
                key={name}
                name={name}
                type={item.type}
                value={item.value as number | string | null}
                isActive={activeVariables.includes(name)}
                isChanged={changedVariables.includes(name)}
              />
            ))}
          </div>
        </div>
      )}

      {/* char[] with string values (displayed as simple cells) */}
      {charArraysAsStrings.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Șiruri de caractere</h3>
          <div className="flex flex-wrap gap-4">
            {charArraysAsStrings.map(([name, item]) => (
              <VariableCell
                key={name}
                name={name}
                type="char[]"
                value={item.value as string}
                isActive={activeVariables.includes(name)}
                isChanged={changedVariables.includes(name)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Arrays */}
      {arrays.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Vectori</h3>
          <div className="space-y-4">
            {arrays.map(([name, item]) => (
              <ArrayVisualizer
                key={name}
                name={name}
                values={item.value as (number | string | null)[]}
                activeIndex={
                  activeVariables.includes(name) ? undefined : undefined
                }
                changedIndices={
                  changedVariables.includes(name) ? [] : []
                }
              />
            ))}
          </div>
        </div>
      )}

      {/* Matrices */}
      {matrices.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Matrice</h3>
          <div className="space-y-4">
            {matrices.map(([name, item]) => (
              <MatrixVisualizer
                key={name}
                name={name}
                values={item.value as (number | string | null)[][]}
              />
            ))}
          </div>
        </div>
      )}

      {/* Strings */}
      {strings.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Șiruri de caractere</h3>
          <div className="space-y-4">
            {strings.map(([name, item]) => (
              <StringVisualizer
                key={name}
                name={name}
                value={item.value as string}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
