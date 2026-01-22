/**
 * Graph Toolbar Component
 * Tools for building and manipulating graphs
 */

import type { IconName } from '../../icons/types'
import { type GraphTool, type GraphType, ROMANIAN_LABELS } from '../../graph/types'
import { Icon } from '../Icon'

interface GraphToolbarProps {
  activeTool: GraphTool
  graphType: GraphType
  canUndo: boolean
  canRedo: boolean
  onToolChange: (tool: GraphTool) => void
  onGraphTypeChange: (type: GraphType) => void
  onUndo: () => void
  onRedo: () => void
  onClear: () => void
  onLoadPreset: (preset: 'triangle' | 'square' | 'pentagon' | 'complete4' | 'star') => void
}

interface ToolButtonProps {
  tool: GraphTool
  activeTool: GraphTool
  icon: IconName
  label: string
  onClick: () => void
}

function ToolButton({ tool, activeTool, icon, label, onClick }: ToolButtonProps) {
  const isActive = tool === activeTool
  const iconColor = isActive ? '#ffffff' : undefined

  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium
        transition-colors duration-150
        ${isActive
          ? 'bg-primary-600 text-white shadow-md'
          : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
        }
      `}
      title={label}
      aria-pressed={isActive}
    >
      <span className="text-lg">
        <Icon name={icon} size={28} color={iconColor} />
      </span>
      <span>{label}</span>
    </button>
  )
}

export function GraphToolbar({
  activeTool,
  graphType,
  canUndo,
  canRedo,
  onToolChange,
  onGraphTypeChange,
  onUndo,
  onRedo,
  onClear,
  onLoadPreset,
}: GraphToolbarProps) {
  const edgeLabel = graphType === 'orientat'
    ? ROMANIAN_LABELS.adaugaArc
    : ROMANIAN_LABELS.adaugaMuchie

  const removeEdgeLabel = graphType === 'orientat'
    ? ROMANIAN_LABELS.stergeArc
    : ROMANIAN_LABELS.stergeMuchie

  return (
    <div className="flex flex-col gap-4 p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
      {/* Graph Type Selector */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">Tipul grafului</label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onGraphTypeChange('neorientat')}
            className={`
              flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors
              ${graphType === 'neorientat'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }
            `}
          >
            Neorientat
          </button>
          <button
            type="button"
            onClick={() => onGraphTypeChange('orientat')}
            className={`
              flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors
              ${graphType === 'orientat'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }
            `}
          >
            Orientat
          </button>
        </div>
      </div>

      <hr className="border-gray-200" />

      {/* Tools */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">Instrumente</label>
        <div className="grid grid-cols-2 gap-2">
          <ToolButton
            tool="select"
            activeTool={activeTool}
            icon="hand"
            label={ROMANIAN_LABELS.selecteaza}
            onClick={() => onToolChange('select')}
          />
          <ToolButton
            tool="addNode"
            activeTool={activeTool}
            icon="add-node"
            label={ROMANIAN_LABELS.adaugaNod}
            onClick={() => onToolChange('addNode')}
          />
          <ToolButton
            tool="addEdge"
            activeTool={activeTool}
            icon="edge"
            label={edgeLabel}
            onClick={() => onToolChange('addEdge')}
          />
          <ToolButton
            tool="removeNode"
            activeTool={activeTool}
            icon="trash"
            label={ROMANIAN_LABELS.stergeNod}
            onClick={() => onToolChange('removeNode')}
          />
          <ToolButton
            tool="removeEdge"
            activeTool={activeTool}
            icon="scissors"
            label={removeEdgeLabel}
            onClick={() => onToolChange('removeEdge')}
          />
        </div>
      </div>

      <hr className="border-gray-200" />

      {/* Undo/Redo/Clear */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">Acțiuni</label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="flex-1 px-3 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-2 justify-center"
            title="Anulează (Ctrl+Z)"
          >
            <Icon name="undo" size={20} color={canUndo ? '#374151' : '#9CA3AF'} />
            Undo
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            className="flex-1 px-3 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-2 justify-center"
            title="Refă (Ctrl+Y)"
          >
            <Icon name="redo" size={20} color={canRedo ? '#374151' : '#9CA3AF'} />
            Redo
          </button>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="w-full px-3 py-2 rounded-lg text-sm font-medium bg-error-50 text-error-700 hover:bg-error-100 transition-colors inline-flex items-center gap-2 justify-center"
        >
          <Icon name="trash" size={22} color="#dc2626" /> {ROMANIAN_LABELS.sterge} tot
        </button>
      </div>

      <hr className="border-gray-200" />

      {/* Preset Graphs */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">Grafuri predefinite</label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onLoadPreset('triangle')}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-accent-50 text-accent-700 hover:bg-accent-100 transition-colors"
          >
            <Icon name="triangle" size={24} color="#ca8a04" /> Triunghi
          </button>
          <button
            type="button"
            onClick={() => onLoadPreset('square')}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-accent-50 text-accent-700 hover:bg-accent-100 transition-colors"
          >
            <Icon name="square" size={24} color="#ca8a04" /> Pătrat
          </button>
          <button
            type="button"
            onClick={() => onLoadPreset('pentagon')}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-accent-50 text-accent-700 hover:bg-accent-100 transition-colors"
          >
            <Icon name="pentagon" size={24} color="#ca8a04" /> Pentagon
          </button>
          <button
            type="button"
            onClick={() => onLoadPreset('complete4')}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-accent-50 text-accent-700 hover:bg-accent-100 transition-colors"
          >
            <Icon name="complete" size={24} color="#ca8a04" /> K₄ complet
          </button>
          <button
            type="button"
            onClick={() => onLoadPreset('star')}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-accent-50 text-accent-700 hover:bg-accent-100 transition-colors col-span-2"
          >
            <Icon name="star" size={24} color="#ca8a04" /> Stea (5 noduri)
          </button>
        </div>
      </div>
    </div>
  )
}

export default GraphToolbar
