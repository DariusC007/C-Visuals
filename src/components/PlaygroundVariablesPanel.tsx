import type { ExecutionState } from '../interpreter'

interface PlaygroundVariablesPanelProps {
  state: ExecutionState | null
  className?: string
}

export function PlaygroundVariablesPanel({ state, className = '' }: PlaygroundVariablesPanelProps) {
  if (!state) {
    return (
      <div className={`bg-white border border-gray-200 rounded-lg p-4 ${className}`}>
        <h3 className="text-sm font-medium text-gray-700 mb-3">Variabile</h3>
        <p className="text-gray-500 text-sm italic">Rulează programul pentru a vedea variabilele</p>
      </div>
    )
  }

  const variables = Object.entries(state.variables)
  const arrays = Object.entries(state.arrays)
  const structs = Object.entries(state.structs || {})
  const pointers = Object.entries(state.pointers || {})

  const hasData = variables.length > 0 || arrays.length > 0 || structs.length > 0 || pointers.length > 0

  return (
    <div className={`bg-white border border-gray-200 rounded-lg p-4 ${className}`}>
      <h3 className="text-sm font-medium text-gray-700 mb-3">Variabile</h3>

      {!hasData ? (
        <p className="text-gray-500 text-sm italic">Nu există variabile declarate</p>
      ) : (
        <div className="space-y-4">
          {/* Simple variables */}
          {variables.length > 0 && (
            <div className="space-y-2">
              {variables.map(([name, value]) => (
                <div
                  key={name}
                  className={`flex items-center justify-between p-2 rounded transition-colors ${
                    state.highlightedVar === name
                      ? 'bg-primary-100 ring-2 ring-primary-400'
                      : 'bg-gray-100'
                  }`}
                >
                  <span className="font-mono text-sm font-medium text-gray-700">{name}</span>
                  <span
                    className={`font-mono text-sm px-2 py-1 rounded ${
                      typeof value === 'string'
                        ? value.startsWith('0x') || value === 'nullptr'
                          ? 'bg-purple-100 text-purple-800'  // Pointer values
                          : value.startsWith('&')
                          ? 'bg-orange-100 text-orange-800'  // Reference values
                          : value.endsWith('{...}')
                          ? 'bg-pink-100 text-pink-800'  // Struct values
                          : 'bg-green-100 text-green-800'  // String values
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {typeof value === 'string' && !value.startsWith('0x') && !value.startsWith('&') && !value.endsWith('{...}') && value !== 'nullptr'
                      ? `"${value}"`
                      : value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Structs */}
          {structs.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Structuri</h4>
              {structs.map(([name, struct]) => (
                <div key={name} className="bg-pink-50 rounded-lg p-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-sm font-medium text-pink-800">
                      {struct.typeName} {name}
                    </span>
                  </div>
                  <div className="pl-2 border-l-2 border-pink-200 space-y-1">
                    {Object.entries(struct.members).map(([memberName, memberValue]) => (
                      <div key={memberName} className="flex items-center justify-between text-xs">
                        <span className="font-mono text-pink-700">.{memberName}</span>
                        <span className="font-mono bg-white px-2 py-0.5 rounded text-pink-900">
                          {String(memberValue)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pointers */}
          {pointers.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Pointeri</h4>
              {pointers.map(([name, ptr]) => (
                <div
                  key={name}
                  className="flex items-center justify-between p-2 bg-purple-50 rounded"
                >
                  <span className="font-mono text-sm font-medium text-purple-700">{name}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm px-2 py-1 rounded bg-purple-100 text-purple-800">
                      {ptr.address === null ? 'nullptr' : `0x${ptr.address.toString(16)}`}
                    </span>
                    {ptr.target && (
                      <span className="text-xs text-purple-500">→ {ptr.target}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Arrays */}
          {arrays.length > 0 && (
            <div className="space-y-3">
              {arrays.map(([name, values]) => (
                <div key={name} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-medium text-gray-800">
                      {name}[{values.length}]
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {values.slice(0, 20).map((value, index) => (
                      <div
                        key={index}
                        className={`flex flex-col items-center ${
                          state.highlightedArray?.name === name &&
                          state.highlightedArray?.index === index
                            ? 'ring-2 ring-primary-400 rounded'
                            : ''
                        }`}
                      >
                        <span className="text-xs text-gray-400">{index}</span>
                        <span
                          className={`font-mono text-xs px-2 py-1 rounded min-w-[2rem] text-center ${
                            state.highlightedArray?.name === name &&
                            state.highlightedArray?.index === index
                              ? 'bg-primary-200 text-primary-800'
                              : typeof value === 'string'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {typeof value === 'string' ? `"${value}"` : value}
                        </span>
                      </div>
                    ))}
                    {values.length > 20 && (
                      <span className="text-gray-400 text-sm self-end">
                        +{values.length - 20} mai multe
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Call Stack */}
          {state.callStack && state.callStack.length > 0 && (
            <div className="space-y-1">
              <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Call Stack</h4>
              <div className="flex flex-col gap-1">
                {state.callStack.map((funcName, index) => (
                  <div
                    key={index}
                    className="font-mono text-xs px-2 py-1 bg-yellow-100 text-yellow-800 rounded"
                  >
                    {funcName}()
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
