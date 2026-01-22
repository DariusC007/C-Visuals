/**
 * Graph Formula Panel Component
 * Displays key graph formulas and computed values
 */

import type { GraphType } from '../../graph/types'
import { ROMANIAN_LABELS } from '../../graph/types'
import { Icon } from '../Icon'

interface GraphFormulaPanelProps {
  n: number        // Number of nodes
  m: number        // Number of edges
  maxEdges: number // Maximum possible edges
  graphType: GraphType
  sumDegrees: number
  componentCount: number
  isConnected: boolean
  isTree: boolean
  isComplete: boolean
}

interface FormulaCardProps {
  label: string
  formula: string
  value: string | number
  description?: string
  highlight?: boolean
}

function FormulaCard({ label, formula, value, description, highlight }: FormulaCardProps) {
  return (
    <div
      className={`
        p-3 rounded-lg border
        ${highlight 
          ? 'bg-accent-50 border-accent-200' 
          : 'bg-gray-50 border-gray-200'
        }
      `}
    >
      <div className="flex items-baseline justify-between mb-1">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className={`text-lg font-bold ${highlight ? 'text-accent-700' : 'text-primary-700'}`}>
          {value}
        </span>
      </div>
      <div className="text-xs font-mono text-gray-500 mb-1">{formula}</div>
      {description && (
        <div className="text-xs text-gray-400">{description}</div>
      )}
    </div>
  )
}

export function GraphFormulaPanel({
  n,
  m,
  maxEdges,
  graphType,
  sumDegrees,
  componentCount,
  isConnected,
  isTree,
  isComplete,
}: GraphFormulaPanelProps) {
  const edgeLabel = graphType === 'orientat' ? ROMANIAN_LABELS.arce : ROMANIAN_LABELS.muchii
  const maxEdgeFormula = graphType === 'orientat' ? 'n(n-1)' : 'n(n-1)/2'

  return (
    <div className="flex flex-col gap-3 p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
      <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
        <Icon name="formula" size={22} /> {ROMANIAN_LABELS.formule}
      </h3>

      {/* Basic counts */}
      <div className="grid grid-cols-2 gap-2">
        <FormulaCard
          label={ROMANIAN_LABELS.noduri}
          formula="n"
          value={n}
          description="Numărul de vârfuri"
        />
        <FormulaCard
          label={edgeLabel}
          formula="m"
          value={m}
          description={`Numărul de ${edgeLabel.toLowerCase()}`}
        />
      </div>

      {/* Max edges */}
      <FormulaCard
        label={`Maxim ${edgeLabel.toLowerCase()}`}
        formula={maxEdgeFormula}
        value={maxEdges}
        description={`Pentru n=${n}: ${maxEdgeFormula} = ${maxEdges}`}
        highlight={m === maxEdges && m > 0}
      />

      {/* Degree sum (handshaking lemma) */}
      <FormulaCard
        label="Suma gradelor"
        formula="Σdeg(v) = 2m"
        value={sumDegrees}
        description={`Verificare: 2 × ${m} = ${2 * m}`}
      />

      {/* Graph properties */}
      <div className="border-t border-gray-200 pt-3 mt-1">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Proprietăți speciale</h4>
        <div className="space-y-2">
          {/* Connected */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Graf conex</span>
            <span className={`font-medium ${isConnected ? 'text-success-600' : 'text-gray-400'}`}>
              {isConnected ? '✓ Da' : '✗ Nu'}
            </span>
          </div>
          
          {/* Component count */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">{ROMANIAN_LABELS.componenteConexe}</span>
            <span className="font-medium text-gray-700">{componentCount}</span>
          </div>

          {/* Tree */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Arbore</span>
            <span className={`font-medium ${isTree ? 'text-success-600' : 'text-gray-400'}`}>
              {isTree ? '✓ Da' : '✗ Nu'}
              {n > 0 && (
                <span className="text-xs text-gray-400 ml-1">
                  (m = n-1 = {n - 1})
                </span>
              )}
            </span>
          </div>

          {/* Complete */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Graf complet (K{n > 0 ? `₍ₙ₌${n}₎` : 'ₙ'})</span>
            <span className={`font-medium ${isComplete ? 'text-success-600' : 'text-gray-400'}`}>
              {isComplete ? '✓ Da' : '✗ Nu'}
            </span>
          </div>
        </div>
      </div>

      {/* Formulas reference */}
      <div className="border-t border-gray-200 pt-3 mt-1">
        <details className="text-sm">
          <summary className="cursor-pointer text-gray-600 hover:text-gray-800 flex items-center gap-2">
            <Icon name="reference" size={22} /> Formule de referință
          </summary>
          <div className="mt-2 space-y-2 text-xs text-gray-500">
            <p><strong>Graf neorientat:</strong></p>
            <ul className="list-disc list-inside ml-2 space-y-1">
              <li>Muchii maxime: n(n-1)/2</li>
              <li>Σdeg(v) = 2m</li>
              <li>Arbore: m = n-1, conex</li>
            </ul>
            <p className="mt-2"><strong>Graf orientat:</strong></p>
            <ul className="list-disc list-inside ml-2 space-y-1">
              <li>Arce maxime: n(n-1)</li>
              <li>Σd⁻(v) = Σd⁺(v) = m</li>
            </ul>
          </div>
        </details>
      </div>
    </div>
  )
}

export default GraphFormulaPanel
