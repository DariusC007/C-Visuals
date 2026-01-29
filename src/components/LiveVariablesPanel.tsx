import { useMemo } from 'react'
import { parseLiveVariables, getTypeDisplayName } from '../utils'
import type { LiveVariable } from '../utils'

interface LiveVariablesPanelProps {
  code: string
  className?: string
}

export function LiveVariablesPanel({ code, className = '' }: LiveVariablesPanelProps) {
  const { variables } = useMemo(() => parseLiveVariables(code), [code])

  if (variables.length === 0) {
    return (
      <div className={`bg-white border border-gray-200 rounded-lg p-4 ${className}`}>
        <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 text-xs">
            ⚡
          </span>
          Variabile Live
        </h3>
        <p className="text-gray-500 text-sm italic">
          Declară variabile pentru a le vedea aici în timp real
        </p>
        <div className="mt-3 p-3 bg-gray-50 rounded-md border border-gray-100">
          <p className="text-xs text-gray-500 font-mono">
            Exemplu: <span className="text-blue-600">int n = 5;</span>
          </p>
        </div>
      </div>
    )
  }

  const simpleVars = variables.filter(v => !v.isArray)
  const arrays = variables.filter(v => v.isArray)

  return (
    <div className={`bg-white border border-gray-200 rounded-lg p-4 overflow-auto ${className}`}>
      <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 text-xs">
          ⚡
        </span>
        Variabile Live
        <span className="ml-auto text-xs text-gray-400 font-normal">
          {variables.length} {variables.length === 1 ? 'variabilă' : 'variabile'}
        </span>
      </h3>

      <div className="space-y-3">
        {/* Simple variables */}
        {simpleVars.length > 0 && (
          <div className="space-y-2">
            {simpleVars.map((variable) => (
              <VariableRow key={`${variable.name}-${variable.line}`} variable={variable} />
            ))}
          </div>
        )}

        {/* Arrays */}
        {arrays.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider pt-2 border-t border-gray-100">
              Vectori
            </h4>
            {arrays.map((variable) => (
              <ArrayRow key={`${variable.name}-${variable.line}`} variable={variable} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function VariableRow({ variable }: { variable: LiveVariable }) {
  const displayValue = variable.value !== null ? String(variable.value) : '?'
  const isUninitialized = variable.value === null
  
  return (
    <div
      className="flex items-center justify-between p-2 rounded bg-gradient-to-r from-gray-50 to-white border border-gray-100 hover:border-emerald-200 transition-colors"
    >
      <div className="flex items-center gap-2">
        <span className="font-mono text-sm font-semibold text-gray-800">
          {variable.name}
        </span>
        <span className="text-xs px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">
          {getTypeDisplayName(variable.type)}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span
          className={`font-mono text-sm px-2 py-1 rounded ${
            isUninitialized
              ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
              : typeof variable.value === 'string' && !variable.value.startsWith("'")
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-blue-50 text-blue-700 border border-blue-200'
          }`}
        >
          {isUninitialized ? (
            <span className="italic">nedefinit</span>
          ) : typeof variable.value === 'string' && !variable.value.startsWith("'") ? (
            `"${displayValue}"`
          ) : (
            displayValue
          )}
        </span>
        <span className="text-xs text-gray-400">
          L{variable.line}
        </span>
      </div>
    </div>
  )
}

function ArrayRow({ variable }: { variable: LiveVariable }) {
  const values = variable.arrayValues || []
  const displayValues = values.slice(0, 10) // Show max 10 elements
  const hasMore = values.length > 10
  
  return (
    <div className="p-2 rounded bg-gradient-to-r from-indigo-50/50 to-white border border-indigo-100">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-semibold text-indigo-800">
            {variable.name}[{variable.arraySize}]
          </span>
          <span className="text-xs px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-600">
            {getTypeDisplayName(variable.type)}[]
          </span>
        </div>
        <span className="text-xs text-gray-400">
          L{variable.line}
        </span>
      </div>
      
      <div className="flex flex-wrap gap-1">
        {displayValues.map((val, idx) => (
          <div
            key={idx}
            className="flex flex-col items-center"
          >
            <span className="text-[10px] text-gray-400 mb-0.5">{idx}</span>
            <span className="font-mono text-xs px-2 py-1 rounded bg-white border border-indigo-200 text-indigo-700 min-w-[28px] text-center">
              {val !== null ? String(val) : '?'}
            </span>
          </div>
        ))}
        {hasMore && (
          <div className="flex items-end">
            <span className="text-xs text-gray-400 px-2 py-1">
              +{values.length - 10} more
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
