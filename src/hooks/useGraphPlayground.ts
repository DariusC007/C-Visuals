/**
 * Graph Playground Hook
 * State management for the interactive graph visualization
 */

import { useState, useCallback, useMemo, useRef } from 'react'
import type {
  GraphNode,
  GraphEdge,
  GraphType,
  GraphState,
  ToolState,
  CanvasState,
  KnowledgeToggles,
  GraphTool,
} from '../graph/types'
import {
  createDefaultToolState,
  createDefaultCanvasState,
  createDefaultKnowledgeToggles,
  NODE_RADIUS,
} from '../graph/types'
import {
  computeDegrees,
  findIsolatedNodes,
  findConnectedComponents,
  computeMaxEdges,
  findChains,
  findCycles,
  edgeExists,
  isSelfLoop,
} from '../graph/graphAnalysis'

// === Node Label Generation ===
function generateNodeLabel(existingNodes: GraphNode[]): string {
  // Use letters A, B, C, etc.
  const usedLabels = new Set(existingNodes.map((n) => n.label))
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  
  for (const letter of alphabet) {
    if (!usedLabels.has(letter)) {
      return letter
    }
  }
  
  // If all letters used, use numbers
  let num = 1
  while (usedLabels.has(`N${num}`)) {
    num++
  }
  return `N${num}`
}

// === ID Generation ===
let nodeIdCounter = 0
let edgeIdCounter = 0

function generateNodeId(): string {
  return `node-${++nodeIdCounter}-${Date.now()}`
}

function generateEdgeId(): string {
  return `edge-${++edgeIdCounter}-${Date.now()}`
}

// === Hook ===

export function useGraphPlayground() {
  // === Core State ===
  const [nodes, setNodes] = useState<GraphNode[]>([])
  const [edges, setEdges] = useState<GraphEdge[]>([])
  const [graphType, setGraphType] = useState<GraphType>('neorientat')
  
  // === Tool State ===
  const [toolState, setToolState] = useState<ToolState>(createDefaultToolState())
  
  // === Canvas State ===
  const [canvasState, setCanvasState] = useState<CanvasState>(createDefaultCanvasState())
  
  // === Knowledge Toggles ===
  const [knowledgeToggles, setKnowledgeToggles] = useState<KnowledgeToggles>(
    createDefaultKnowledgeToggles()
  )

  // === Undo/Redo Stack ===
  const historyRef = useRef<{ nodes: GraphNode[]; edges: GraphEdge[] }[]>([])
  const historyIndexRef = useRef(-1)
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)

  // Update undo/redo availability
  const updateUndoRedoState = useCallback(() => {
    setCanUndo(historyIndexRef.current > 0)
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1)
  }, [])

  // === Computed Properties (Memoized) ===
  
  const degrees = useMemo(
    () => computeDegrees(nodes, edges, graphType),
    [nodes, edges, graphType]
  )

  const isolatedNodes = useMemo(
    () => findIsolatedNodes(degrees),
    [degrees]
  )

  const connectedComponents = useMemo(
    () => findConnectedComponents(nodes, edges),
    [nodes, edges]
  )

  const chains = useMemo(
    () => findChains(nodes, edges, graphType),
    [nodes, edges, graphType]
  )

  const cycles = useMemo(
    () => findCycles(nodes, edges, graphType),
    [nodes, edges, graphType]
  )

  const n = nodes.length
  const m = edges.length
  const maxEdges = computeMaxEdges(n, graphType)

  // === Full Graph State ===
  const graphState: GraphState = useMemo(
    () => ({
      nodes,
      edges,
      graphType,
      degrees,
      isolatedNodes,
      connectedComponents,
      chains,
      cycles,
      n,
      m,
      maxEdges,
    }),
    [nodes, edges, graphType, degrees, isolatedNodes, connectedComponents, chains, cycles, n, m, maxEdges]
  )

  // === History Management ===

  const saveToHistory = useCallback(() => {
    const newState = { nodes: [...nodes], edges: [...edges] }
    // Truncate forward history if we're not at the end
    historyRef.current = historyRef.current.slice(0, historyIndexRef.current + 1)
    historyRef.current.push(newState)
    historyIndexRef.current = historyRef.current.length - 1
    
    // Limit history size
    if (historyRef.current.length > 50) {
      historyRef.current.shift()
      historyIndexRef.current--
    }
    updateUndoRedoState()
  }, [nodes, edges, updateUndoRedoState])

  const undo = useCallback(() => {
    if (historyIndexRef.current > 0) {
      historyIndexRef.current--
      const prevState = historyRef.current[historyIndexRef.current]
      setNodes(prevState.nodes)
      setEdges(prevState.edges)
      updateUndoRedoState()
    }
  }, [updateUndoRedoState])

  const redo = useCallback(() => {
    if (historyIndexRef.current < historyRef.current.length - 1) {
      historyIndexRef.current++
      const nextState = historyRef.current[historyIndexRef.current]
      setNodes(nextState.nodes)
      setEdges(nextState.edges)
      updateUndoRedoState()
    }
  }, [updateUndoRedoState])

  // === Node Operations ===

  const addNode = useCallback((x: number, y: number) => {
    saveToHistory()
    const newNode: GraphNode = {
      id: generateNodeId(),
      label: generateNodeLabel(nodes),
      x,
      y,
    }
    setNodes((prev) => [...prev, newNode])
    return newNode
  }, [nodes, saveToHistory])

  const removeNode = useCallback((nodeId: string) => {
    saveToHistory()
    setNodes((prev) => prev.filter((n) => n.id !== nodeId))
    // Also remove all edges connected to this node
    setEdges((prev) => prev.filter((e) => e.source !== nodeId && e.target !== nodeId))
    // Clear selection if removed node was selected
    setToolState((prev) => ({
      ...prev,
      selectedNodeId: prev.selectedNodeId === nodeId ? null : prev.selectedNodeId,
      edgeStartNodeId: prev.edgeStartNodeId === nodeId ? null : prev.edgeStartNodeId,
    }))
  }, [saveToHistory])

  const moveNode = useCallback((nodeId: string, x: number, y: number) => {
    setNodes((prev) =>
      prev.map((n) => (n.id === nodeId ? { ...n, x, y } : n))
    )
  }, [])

  const updateNodeLabel = useCallback((nodeId: string, label: string) => {
    saveToHistory()
    setNodes((prev) =>
      prev.map((n) => (n.id === nodeId ? { ...n, label } : n))
    )
  }, [saveToHistory])

  // === Edge Operations ===

  const addEdge = useCallback((source: string, target: string): GraphEdge | null => {
    // Validation
    if (isSelfLoop(source, target)) {
      return null // No self-loops allowed in simple graphs
    }
    if (edgeExists(edges, source, target, graphType)) {
      return null // Edge already exists
    }

    saveToHistory()
    const newEdge: GraphEdge = {
      id: generateEdgeId(),
      source,
      target,
    }
    setEdges((prev) => [...prev, newEdge])
    return newEdge
  }, [edges, graphType, saveToHistory])

  const removeEdge = useCallback((edgeId: string) => {
    saveToHistory()
    setEdges((prev) => prev.filter((e) => e.id !== edgeId))
  }, [saveToHistory])

  // === Tool Operations ===

  const setActiveTool = useCallback((tool: GraphTool) => {
    setToolState((prev) => ({
      ...prev,
      activeTool: tool,
      edgeStartNodeId: null, // Reset edge creation state
    }))
  }, [])

  const selectNode = useCallback((nodeId: string | null) => {
    setToolState((prev) => ({
      ...prev,
      selectedNodeId: nodeId,
    }))
  }, [])

  const setHoveredNode = useCallback((nodeId: string | null) => {
    setToolState((prev) => ({
      ...prev,
      hoveredNodeId: nodeId,
    }))
  }, [])

  const setHoveredEdge = useCallback((edgeId: string | null) => {
    setToolState((prev) => ({
      ...prev,
      hoveredEdgeId: edgeId,
    }))
  }, [])

  const startEdgeCreation = useCallback((nodeId: string) => {
    setToolState((prev) => ({
      ...prev,
      edgeStartNodeId: nodeId,
    }))
  }, [])

  const completeEdgeCreation = useCallback((targetNodeId: string): boolean => {
    const sourceId = toolState.edgeStartNodeId
    if (!sourceId || sourceId === targetNodeId) {
      setToolState((prev) => ({ ...prev, edgeStartNodeId: null }))
      return false
    }

    const result = addEdge(sourceId, targetNodeId)
    setToolState((prev) => ({ ...prev, edgeStartNodeId: null }))
    return result !== null
  }, [toolState.edgeStartNodeId, addEdge])

  const cancelEdgeCreation = useCallback(() => {
    setToolState((prev) => ({ ...prev, edgeStartNodeId: null }))
  }, [])

  // === Canvas Operations ===

  const setCanvasSize = useCallback((width: number, height: number) => {
    setCanvasState((prev) => ({ ...prev, width, height }))
  }, [])

  const setZoom = useCallback((zoom: number) => {
    setCanvasState((prev) => ({ ...prev, zoom: Math.max(0.5, Math.min(2, zoom)) }))
  }, [])

  const setPan = useCallback((panX: number, panY: number) => {
    setCanvasState((prev) => ({ ...prev, panX, panY }))
  }, [])

  const startDragging = useCallback((nodeId: string) => {
    setCanvasState((prev) => ({ ...prev, isDragging: true, draggedNodeId: nodeId }))
  }, [])

  const stopDragging = useCallback(() => {
    if (canvasState.isDragging) {
      saveToHistory() // Save position change to history
    }
    setCanvasState((prev) => ({ ...prev, isDragging: false, draggedNodeId: null }))
  }, [canvasState.isDragging, saveToHistory])

  // === Knowledge Toggle Operations ===

  const toggleKnowledge = useCallback((key: keyof KnowledgeToggles) => {
    setKnowledgeToggles((prev) => ({ ...prev, [key]: !prev[key] }))
  }, [])

  const setAllKnowledge = useCallback((value: boolean) => {
    setKnowledgeToggles({
      grade: value,
      noduriIzolate: value,
      componenteConexe: value,
      lanturi: value,
      cicluri: value,
    })
  }, [])

  // === Graph Type Change ===

  const changeGraphType = useCallback((newType: GraphType) => {
    if (newType === graphType) return
    
    saveToHistory()
    setGraphType(newType)
    
    // When switching from orientat to neorientat, remove duplicate edges
    if (newType === 'neorientat') {
      setEdges((prev) => {
        const seen = new Set<string>()
        return prev.filter((edge) => {
          const key = [edge.source, edge.target].sort().join('-')
          if (seen.has(key)) return false
          seen.add(key)
          return true
        })
      })
    }
  }, [graphType, saveToHistory])

  // === Reset & Clear ===

  const clearGraph = useCallback(() => {
    saveToHistory()
    setNodes([])
    setEdges([])
    setToolState(createDefaultToolState())
  }, [saveToHistory])

  const resetAll = useCallback(() => {
    setNodes([])
    setEdges([])
    setGraphType('neorientat')
    setToolState(createDefaultToolState())
    setCanvasState(createDefaultCanvasState())
    setKnowledgeToggles(createDefaultKnowledgeToggles())
    historyRef.current = []
    historyIndexRef.current = -1
  }, [])

  // === Preset Graphs ===

  const loadPresetGraph = useCallback((preset: 'triangle' | 'square' | 'pentagon' | 'complete4' | 'star') => {
    saveToHistory()
    
    const centerX = canvasState.width / 2
    const centerY = canvasState.height / 2
    const radius = Math.min(canvasState.width, canvasState.height) * 0.3

    let newNodes: GraphNode[] = []
    let newEdges: GraphEdge[] = []

    const createRegularPolygon = (n: number, labels: string[]) => {
      const nodes: GraphNode[] = []
      for (let i = 0; i < n; i++) {
        const angle = (2 * Math.PI * i) / n - Math.PI / 2
        nodes.push({
          id: generateNodeId(),
          label: labels[i] || String.fromCharCode(65 + i),
          x: centerX + radius * Math.cos(angle),
          y: centerY + radius * Math.sin(angle),
        })
      }
      return nodes
    }

    switch (preset) {
      case 'triangle': {
        newNodes = createRegularPolygon(3, ['A', 'B', 'C'])
        newEdges = [
          { id: generateEdgeId(), source: newNodes[0].id, target: newNodes[1].id },
          { id: generateEdgeId(), source: newNodes[1].id, target: newNodes[2].id },
          { id: generateEdgeId(), source: newNodes[2].id, target: newNodes[0].id },
        ]
        break
      }
      case 'square': {
        newNodes = createRegularPolygon(4, ['A', 'B', 'C', 'D'])
        newEdges = [
          { id: generateEdgeId(), source: newNodes[0].id, target: newNodes[1].id },
          { id: generateEdgeId(), source: newNodes[1].id, target: newNodes[2].id },
          { id: generateEdgeId(), source: newNodes[2].id, target: newNodes[3].id },
          { id: generateEdgeId(), source: newNodes[3].id, target: newNodes[0].id },
        ]
        break
      }
      case 'pentagon': {
        newNodes = createRegularPolygon(5, ['A', 'B', 'C', 'D', 'E'])
        newEdges = [
          { id: generateEdgeId(), source: newNodes[0].id, target: newNodes[1].id },
          { id: generateEdgeId(), source: newNodes[1].id, target: newNodes[2].id },
          { id: generateEdgeId(), source: newNodes[2].id, target: newNodes[3].id },
          { id: generateEdgeId(), source: newNodes[3].id, target: newNodes[4].id },
          { id: generateEdgeId(), source: newNodes[4].id, target: newNodes[0].id },
        ]
        break
      }
      case 'complete4': {
        newNodes = createRegularPolygon(4, ['A', 'B', 'C', 'D'])
        // All pairs connected
        for (let i = 0; i < newNodes.length; i++) {
          for (let j = i + 1; j < newNodes.length; j++) {
            newEdges.push({
              id: generateEdgeId(),
              source: newNodes[i].id,
              target: newNodes[j].id,
            })
          }
        }
        break
      }
      case 'star': {
        // Center node + 5 outer nodes
        const centerNode: GraphNode = {
          id: generateNodeId(),
          label: 'A',
          x: centerX,
          y: centerY,
        }
        newNodes = [centerNode]
        for (let i = 0; i < 5; i++) {
          const angle = (2 * Math.PI * i) / 5 - Math.PI / 2
          newNodes.push({
            id: generateNodeId(),
            label: String.fromCharCode(66 + i),
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle),
          })
          newEdges.push({
            id: generateEdgeId(),
            source: centerNode.id,
            target: newNodes[i + 1].id,
          })
        }
        break
      }
    }

    setNodes(newNodes)
    setEdges(newEdges)
    setToolState(createDefaultToolState())
  }, [canvasState.width, canvasState.height, saveToHistory])

  // === Hit Testing Helpers ===

  const getNodeAtPoint = useCallback((x: number, y: number): GraphNode | null => {
    // Check in reverse order (top-most first)
    for (let i = nodes.length - 1; i >= 0; i--) {
      const node = nodes[i]
      const dx = x - node.x
      const dy = y - node.y
      if (dx * dx + dy * dy <= NODE_RADIUS * NODE_RADIUS) {
        return node
      }
    }
    return null
  }, [nodes])

  const getEdgeAtPoint = useCallback((x: number, y: number): GraphEdge | null => {
    const tolerance = 8
    
    for (const edge of edges) {
      const sourceNode = nodes.find((n) => n.id === edge.source)
      const targetNode = nodes.find((n) => n.id === edge.target)
      if (!sourceNode || !targetNode) continue

      // Point-to-line-segment distance
      const dist = pointToSegmentDistance(
        x, y,
        sourceNode.x, sourceNode.y,
        targetNode.x, targetNode.y
      )
      
      if (dist <= tolerance) {
        return edge
      }
    }
    return null
  }, [nodes, edges])

  return {
    // State
    graphState,
    toolState,
    canvasState,
    knowledgeToggles,
    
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
    updateNodeLabel,
    
    // Edge operations
    addEdge,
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
    setZoom,
    setPan,
    startDragging,
    stopDragging,
    
    // Knowledge toggles
    toggleKnowledge,
    setAllKnowledge,
    
    // Graph type
    changeGraphType,
    
    // History
    undo,
    redo,
    canUndo,
    canRedo,
    
    // Reset
    clearGraph,
    resetAll,
    
    // Presets
    loadPresetGraph,
    
    // Hit testing
    getNodeAtPoint,
    getEdgeAtPoint,
  }
}

// === Utility Functions ===

function pointToSegmentDistance(
  px: number, py: number,
  x1: number, y1: number,
  x2: number, y2: number
): number {
  const dx = x2 - x1
  const dy = y2 - y1
  const lengthSquared = dx * dx + dy * dy
  
  if (lengthSquared === 0) {
    // Segment is a point
    return Math.sqrt((px - x1) ** 2 + (py - y1) ** 2)
  }
  
  // Project point onto line
  let t = ((px - x1) * dx + (py - y1) * dy) / lengthSquared
  t = Math.max(0, Math.min(1, t))
  
  const projX = x1 + t * dx
  const projY = y1 + t * dy
  
  return Math.sqrt((px - projX) ** 2 + (py - projY) ** 2)
}

export type UseGraphPlaygroundReturn = ReturnType<typeof useGraphPlayground>
