/**
 * Graph Playground Page
 * Interactive graph visualization for Romanian Bacalaureat
 */

import { useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Breadcrumb } from '../components'
import {
  GraphCanvas,
  GraphToolbar,
  GraphKnowledgePanel,
  GraphFormulaPanel,
} from '../components/graph'
import { useGraphPlayground } from '../hooks/useGraphPlayground'
import { sumDegrees, isConnected, isTree, isComplete } from '../graph/graphAnalysis'
import { Icon } from '../components/Icon'

export function GraphPlaygroundPage() {
  const {
    // State
    graphState,
    toolState,
    
    // Computed
    degrees,
    isolatedNodes,
    connectedComponents,
    chains,
    cycles,
    n,
    m,
    maxEdges,
    
    // Node operations
    addNode,
    removeNode,
    moveNode,
    
    // Edge operations
    removeEdge,
    
    // Tool operations
    setActiveTool,
    selectNode,
    setHoveredNode,
    setHoveredEdge,
    startEdgeCreation,
    completeEdgeCreation,
    cancelEdgeCreation,
    
    // Canvas operations
    setCanvasSize,
    stopDragging,
    
    // Graph type
    changeGraphType,
    
    // History
    undo,
    redo,
    canUndo,
    canRedo,
    
    // Reset
    clearGraph,
    
    // Presets
    loadPresetGraph,
  } = useGraphPlayground()

  // Document title
  useEffect(() => {
    document.title = 'Playground Grafuri | C++ Visual Bac'
    return () => {
      document.title = 'C++ Visual Bac România'
    }
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Undo: Ctrl+Z
      if (e.ctrlKey && e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        undo()
      }
      // Redo: Ctrl+Y or Ctrl+Shift+Z
      if ((e.ctrlKey && e.key === 'y') || (e.ctrlKey && e.shiftKey && e.key === 'z')) {
        e.preventDefault()
        redo()
      }
      // Escape: Cancel edge creation or deselect
      if (e.key === 'Escape') {
        cancelEdgeCreation()
        selectNode(null)
      }
      // Delete: Remove selected node
      if (e.key === 'Delete' && toolState.selectedNodeId) {
        removeNode(toolState.selectedNodeId)
      }
      // Tool shortcuts
      if (!e.ctrlKey && !e.altKey) {
        switch (e.key) {
          case 's': setActiveTool('select'); break
          case 'n': setActiveTool('addNode'); break
          case 'e': setActiveTool('addEdge'); break
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [undo, redo, cancelEdgeCreation, selectNode, toolState.selectedNodeId, removeNode, setActiveTool])

  // Canvas interaction handlers
  const handleCanvasClick = useCallback((x: number, y: number) => {
    const { activeTool } = toolState

    if (activeTool === 'addNode') {
      addNode(x, y)
    } else if (activeTool === 'select') {
      selectNode(null)
    } else if (activeTool === 'addEdge') {
      cancelEdgeCreation()
    }
  }, [toolState, addNode, selectNode, cancelEdgeCreation])

  const handleNodeClick = useCallback((nodeId: string) => {
    const { activeTool, edgeStartNodeId } = toolState

    switch (activeTool) {
      case 'select':
        selectNode(nodeId)
        break
      case 'addEdge':
        if (edgeStartNodeId === null) {
          startEdgeCreation(nodeId)
        } else {
          completeEdgeCreation(nodeId)
        }
        break
      case 'removeNode':
        removeNode(nodeId)
        break
    }
  }, [toolState, selectNode, startEdgeCreation, completeEdgeCreation, removeNode])

  const handleEdgeClick = useCallback((edgeId: string) => {
    if (toolState.activeTool === 'removeEdge') {
      removeEdge(edgeId)
    }
  }, [toolState.activeTool, removeEdge])

  const handleNodeDrag = useCallback((nodeId: string, x: number, y: number) => {
    moveNode(nodeId, x, y)
  }, [moveNode])

  // Computed stats for formula panel
  const totalDegrees = sumDegrees(degrees)
  const graphIsConnected = isConnected(graphState.nodes, connectedComponents)
  const graphIsTree = isTree(graphState.nodes, graphState.edges, connectedComponents)
  const graphIsComplete = isComplete(graphState.nodes, graphState.edges, graphState.graphType)

  return (
    <main className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      <Helmet>
        <title>Playground Grafuri Interactive — Bacalaureat Informatică | C++ Visual</title>
        <meta name="description" content="Construiește grafuri orientate și neorientate interactiv. Vizualizează grade, componente conexe, lanțuri și cicluri. Gratuit, pentru Bacalaureat informatică." />
        <link rel="canonical" href="/playground/grafuri" />
      </Helmet>
      {/* Skip link */}
      <a href="#graph-canvas" className="skip-link">
        Salt la canvas
      </a>

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Breadcrumb
            items={[
              { label: 'Acasă', href: '/' },
              { label: 'Playground Grafuri' },
            ]}
          />
          <div className="flex items-center gap-3">
            <Link
              to="/playground"
              className="btn btn-secondary text-sm"
              aria-label="Mergi la Playground C++"
            >
              C++ Playground
            </Link>
            <Link
              to="/"
              className="btn btn-secondary text-sm"
              aria-label="Înapoi la pagina principală"
            >
              ← Înapoi
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <section className="py-6 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Title and Description */}
          <div className="mb-6 text-center">
            <h1 className="text-3xl md:text-4xl font-bold text-primary-800 mb-3 flex items-center justify-center gap-2">
              <Icon name="graph" size={32} /> Playground Grafuri
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Construiește și explorează grafuri interactiv. Vizualizează proprietățile 
              grafurilor conform programei de Bacalaureat: grade, componente conexe, 
              lanțuri și cicluri.
            </p>
          </div>

          {/* Main Layout: Desktop 3-column, Mobile stacked */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Panel: Toolbar */}
            <div className="lg:col-span-3 order-2 lg:order-1">
              <GraphToolbar
                activeTool={toolState.activeTool}
                graphType={graphState.graphType}
                canUndo={canUndo}
                canRedo={canRedo}
                onToolChange={setActiveTool}
                onGraphTypeChange={changeGraphType}
                onUndo={undo}
                onRedo={redo}
                onClear={clearGraph}
                onLoadPreset={loadPresetGraph}
              />
            </div>

            {/* Center: Canvas */}
            <div className="lg:col-span-6 order-1 lg:order-2">
              <div 
                id="graph-canvas"
                className="aspect-[4/3] lg:aspect-auto lg:h-[500px]"
              >
                <GraphCanvas
                  nodes={graphState.nodes}
                  edges={graphState.edges}
                  graphType={graphState.graphType}
                  activeTool={toolState.activeTool}
                  selectedNodeId={toolState.selectedNodeId}
                  hoveredNodeId={toolState.hoveredNodeId}
                  hoveredEdgeId={toolState.hoveredEdgeId}
                  edgeStartNodeId={toolState.edgeStartNodeId}
                  isolatedNodes={isolatedNodes}
                  connectedComponents={connectedComponents}
                  showComponents={true}
                  onNodeClick={handleNodeClick}
                  onNodeDoubleClick={(nodeId) => console.log('Double click', nodeId)}
                  onEdgeClick={handleEdgeClick}
                  onCanvasClick={handleCanvasClick}
                  onNodeDragStart={() => {}}
                  onNodeDrag={handleNodeDrag}
                  onNodeDragEnd={stopDragging}
                  onNodeHover={setHoveredNode}
                  onEdgeHover={setHoveredEdge}
                  onSizeChange={setCanvasSize}
                />
              </div>
              
              {/* Tool hints */}
              <div className="mt-3 p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
                <strong>Sfat:</strong>{' '}
                {toolState.activeTool === 'select' && 'Click pe un nod pentru a-l selecta. Trage pentru a-l muta.'}
                {toolState.activeTool === 'addNode' && 'Click pe canvas pentru a adăuga un nod nou.'}
                {toolState.activeTool === 'addEdge' && (
                  toolState.edgeStartNodeId 
                    ? 'Click pe alt nod pentru a completa muchia.'
                    : 'Click pe un nod pentru a începe o muchie.'
                )}
                {toolState.activeTool === 'removeNode' && 'Click pe un nod pentru a-l șterge.'}
                {toolState.activeTool === 'removeEdge' && 'Click pe o muchie pentru a o șterge.'}
                <span className="text-gray-400 ml-2">
                  (Shortcut-uri: S=select, N=nod, E=edge)
                </span>
              </div>
            </div>

            {/* Right Panel: Knowledge & Formulas */}
            <div className="lg:col-span-3 order-3 space-y-4">
              <GraphFormulaPanel
                n={n}
                m={m}
                maxEdges={maxEdges}
                graphType={graphState.graphType}
                sumDegrees={totalDegrees}
                componentCount={connectedComponents.length}
                isConnected={graphIsConnected}
                isTree={graphIsTree}
                isComplete={graphIsComplete}
              />
              <GraphKnowledgePanel
                graphType={graphState.graphType}
                degrees={degrees}
                isolatedNodes={isolatedNodes}
                connectedComponents={connectedComponents}
                chains={chains}
                cycles={cycles}
                nodes={graphState.nodes}
              />
            </div>
          </div>

          {/* Educational info */}
          <div className="mt-8 p-6 bg-primary-50 rounded-xl border border-primary-100">
            <h2 className="text-lg font-semibold text-primary-800 mb-3 flex items-center gap-2">
              <Icon name="book" size={24} /> Ce poți învăța aici?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
              <div>
                <h3 className="font-medium text-primary-700 mb-1">Grafuri neorientate</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Muchii fără direcție</li>
                  <li>Maxim n(n-1)/2 muchii</li>
                  <li>Grad = număr de muchii incidente</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-primary-700 mb-1">Grafuri orientate</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Arce cu direcție (săgeți)</li>
                  <li>Maxim n(n-1) arce</li>
                  <li>Grad intern (d⁻) și extern (d⁺)</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-primary-700 mb-1">Componente conexe</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Subgrafuri maximal conectate</li>
                  <li>Graf conex = o singură componentă</li>
                  <li>Noduri izolate = componentă de 1</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-primary-700 mb-1">Lanțuri și cicluri</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Lanț = secvență de noduri conectate</li>
                  <li>Ciclu = lanț închis</li>
                  <li>Arbore = conex, fără cicluri</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default GraphPlaygroundPage
