/**
 * Graph Knowledge Panel Component
 * Collapsible sections displaying graph properties
 */

import { useState } from 'react'
import { Icon } from '../Icon'
import type {
  NodeDegree,
  ConnectedComponent,
  Chain,
  Cycle,
  GraphType,
} from '../../graph/types'
import { ROMANIAN_LABELS, GRAPH_COLORS } from '../../graph/types'

interface GraphKnowledgePanelProps {
  graphType: GraphType
  degrees: NodeDegree[]
  isolatedNodes: string[]
  connectedComponents: ConnectedComponent[]
  chains: Chain[]
  cycles: Cycle[]
  nodes: { id: string; label: string }[]
}

interface CollapsibleSectionProps {
  title: string
  badge?: string | number
  children: React.ReactNode
  defaultExpanded?: boolean
}

function CollapsibleSection({
  title,
  badge,
  children,
  defaultExpanded = false,
}: CollapsibleSectionProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <span className={`transition-transform ${isExpanded ? 'rotate-90' : ''}`}>
            ▶
          </span>
          {title}
        </div>
        {badge !== undefined && (
          <span className="px-2 py-0.5 text-xs font-medium bg-primary-100 text-primary-700 rounded-full">
            {badge}
          </span>
        )}
      </button>
      {isExpanded && (
        <div className="p-3 border-t border-gray-200 bg-white">
          {children}
        </div>
      )}
    </div>
  )
}

export function GraphKnowledgePanel({
  graphType,
  degrees,
  isolatedNodes,
  connectedComponents,
  chains,
  cycles,
  nodes,
}: GraphKnowledgePanelProps) {
  const getNodeLabel = (nodeId: string): string => {
    return nodes.find((n) => n.id === nodeId)?.label || nodeId
  }

  return (
    <div className="flex flex-col gap-3 p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
      <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
        <Icon name="properties" size={22} /> {ROMANIAN_LABELS.proprietati}
      </h3>

      {/* Degrees Section */}
      <CollapsibleSection
        title={ROMANIAN_LABELS.grad}
        badge={degrees.length}
        defaultExpanded={true}
      >
        {degrees.length > 0 ? (
          <div className="space-y-2">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500">
                  <th className="pb-2">{ROMANIAN_LABELS.nod}</th>
                  {graphType === 'orientat' ? (
                    <>
                      <th className="pb-2 text-center">d⁻</th>
                      <th className="pb-2 text-center">d⁺</th>
                    </>
                  ) : (
                    <th className="pb-2 text-center">{ROMANIAN_LABELS.grad}</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {degrees.map((d) => (
                  <tr key={d.nodeId} className="border-t border-gray-100">
                    <td className="py-1.5 font-medium">{d.label}</td>
                    {graphType === 'orientat' ? (
                      <>
                        <td className="py-1.5 text-center">{d.gradIntern}</td>
                        <td className="py-1.5 text-center">{d.gradExtern}</td>
                      </>
                    ) : (
                      <td className="py-1.5 text-center">{d.grad}</td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="pt-2 text-xs text-gray-500 border-t border-gray-100">
              {graphType === 'orientat' ? (
                <p>d⁻ = {ROMANIAN_LABELS.gradIntern}, d⁺ = {ROMANIAN_LABELS.gradExtern}</p>
              ) : (
                <p>Σgrad(v) = 2m (lema strângerilor de mână)</p>
              )}
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-500 italic">Adaugă noduri pentru a vedea gradele</p>
        )}
      </CollapsibleSection>

      {/* Isolated Nodes Section */}
      <CollapsibleSection
        title={ROMANIAN_LABELS.noduriIzolate}
        badge={isolatedNodes.length}
        defaultExpanded={true}
      >
        {isolatedNodes.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {isolatedNodes.map((nodeId) => (
              <span
                key={nodeId}
                className="px-2 py-1 text-sm font-medium bg-error-100 text-error-700 rounded"
                style={{ borderLeft: `3px solid ${GRAPH_COLORS.node.isolated}` }}
              >
                {getNodeLabel(nodeId)}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 italic">
            {nodes.length > 0 
              ? 'Nu există noduri izolate (toate au cel puțin o muchie)'
              : 'Adaugă noduri pentru a verifica izolarea'
            }
          </p>
        )}
        <p className="mt-2 text-xs text-gray-500">
          Un nod izolat are gradul 0 (nu este conectat la niciun alt nod)
        </p>
      </CollapsibleSection>

      {/* Connected Components Section */}
      <CollapsibleSection
        title={ROMANIAN_LABELS.componenteConexe}
        badge={connectedComponents.length}
      >
        {connectedComponents.length > 0 ? (
          <div className="space-y-2">
            {connectedComponents.map((component, index) => (
              <div
                key={component.id}
                className="p-2 rounded"
                style={{
                  backgroundColor: `${GRAPH_COLORS.component[index % GRAPH_COLORS.component.length]}15`,
                  borderLeft: `3px solid ${GRAPH_COLORS.component[index % GRAPH_COLORS.component.length]}`,
                }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">
                    Componenta {component.id}
                  </span>
                  <span className="text-xs text-gray-500">
                    {component.nodeIds.length} {component.nodeIds.length === 1 ? 'nod' : 'noduri'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {component.nodeIds.map((nodeId) => (
                    <span
                      key={nodeId}
                      className="px-1.5 py-0.5 text-xs font-medium bg-white rounded"
                    >
                      {getNodeLabel(nodeId)}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 italic">Adaugă noduri pentru a vedea componentele conexe</p>
        )}
        <p className="mt-2 text-xs text-gray-500">
          O componentă conexă este un subgraf maximal în care oricare două noduri sunt conectate
        </p>
      </CollapsibleSection>

      {/* Chains Section */}
      <CollapsibleSection
        title={ROMANIAN_LABELS.lanturi}
        badge={chains.length}
      >
        {chains.length > 0 ? (
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {chains.slice(0, 15).map((chain) => (
              <div key={chain.id} className="text-sm">
                <span className="font-mono">
                  {chain.nodeIds.map(getNodeLabel).join(' → ')}
                </span>
                <span className="text-xs text-gray-500 ml-2">
                  (lungime: {chain.length})
                </span>
              </div>
            ))}
            {chains.length > 15 && (
              <p className="text-xs text-gray-500 italic">
                ... și încă {chains.length - 15} lanțuri
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-gray-500 italic">
            {nodes.length > 1 
              ? 'Nu s-au găsit lanțuri (adaugă muchii între noduri)'
              : 'Adaugă cel puțin 2 noduri conectate'
            }
          </p>
        )}
        <p className="mt-2 text-xs text-gray-500">
          Un lanț simplu este o secvență de noduri distincte conectate prin muchii
        </p>
      </CollapsibleSection>

      {/* Cycles Section */}
      <CollapsibleSection
        title={ROMANIAN_LABELS.cicluri}
        badge={cycles.length}
      >
        {cycles.length > 0 ? (
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {cycles.map((cycle) => (
              <div key={cycle.id} className="text-sm">
                <span className="font-mono">
                  {cycle.nodeIds.map(getNodeLabel).join(' → ')}
                </span>
                <span className="text-xs text-gray-500 ml-2">
                  (lungime: {cycle.length})
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 italic">
            {nodes.length >= 3 
              ? 'Nu s-au găsit cicluri'
              : 'Adaugă cel puțin 3 noduri pentru cicluri'
            }
          </p>
        )}
        <p className="mt-2 text-xs text-gray-500">
          Un ciclu simplu este un lanț închis (primul și ultimul nod coincid) fără alte noduri repetate
        </p>
      </CollapsibleSection>
    </div>
  )
}

export default GraphKnowledgePanel
