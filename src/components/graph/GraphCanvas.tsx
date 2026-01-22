/**
 * Graph Canvas Component
 * SVG-based interactive canvas for graph visualization
 */

import { useRef, useEffect, useCallback, useState, type MouseEvent } from 'react'
import type {
  GraphNode,
  GraphEdge,
  GraphType,
  GraphTool,
  ConnectedComponent,
} from '../../graph/types'
import {
  NODE_RADIUS,
  EDGE_THICKNESS,
  ARROW_SIZE,
  GRAPH_COLORS,
} from '../../graph/types'

interface GraphCanvasProps {
  nodes: GraphNode[]
  edges: GraphEdge[]
  graphType: GraphType
  activeTool: GraphTool
  selectedNodeId: string | null
  hoveredNodeId: string | null
  hoveredEdgeId: string | null
  edgeStartNodeId: string | null
  isolatedNodes: string[]
  connectedComponents: ConnectedComponent[]
  showComponents: boolean
  onNodeClick: (nodeId: string) => void
  onNodeDoubleClick: (nodeId: string) => void
  onEdgeClick: (edgeId: string) => void
  onCanvasClick: (x: number, y: number) => void
  onNodeDragStart: (nodeId: string) => void
  onNodeDrag: (nodeId: string, x: number, y: number) => void
  onNodeDragEnd: () => void
  onNodeHover: (nodeId: string | null) => void
  onEdgeHover: (edgeId: string | null) => void
  onSizeChange: (width: number, height: number) => void
}

export function GraphCanvas({
  nodes,
  edges,
  graphType,
  activeTool,
  selectedNodeId,
  hoveredNodeId,
  hoveredEdgeId,
  edgeStartNodeId,
  isolatedNodes,
  connectedComponents,
  showComponents,
  onNodeClick,
  onNodeDoubleClick,
  onEdgeClick,
  onCanvasClick,
  onNodeDragStart,
  onNodeDrag,
  onNodeDragEnd,
  onNodeHover,
  onEdgeHover,
  onSizeChange,
}: GraphCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null)
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null)

  // Handle resize
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry) {
        const { width, height } = entry.contentRect
        onSizeChange(width, height)
      }
    })

    resizeObserver.observe(container)
    return () => resizeObserver.disconnect()
  }, [onSizeChange])

  // Get SVG coordinates from mouse event
  const getSvgCoords = useCallback((e: MouseEvent): { x: number; y: number } => {
    const svg = svgRef.current
    if (!svg) return { x: 0, y: 0 }

    const rect = svg.getBoundingClientRect()
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }
  }, [])

  // Get component color for a node
  const getNodeComponentColor = useCallback((nodeId: string): string => {
    if (!showComponents) return GRAPH_COLORS.node.default
    
    const componentIndex = connectedComponents.findIndex((c) =>
      c.nodeIds.includes(nodeId)
    )
    if (componentIndex >= 0) {
      return GRAPH_COLORS.component[componentIndex % GRAPH_COLORS.component.length]
    }
    return GRAPH_COLORS.node.default
  }, [connectedComponents, showComponents])

  // Get node fill color
  const getNodeFill = useCallback((node: GraphNode): string => {
    if (selectedNodeId === node.id) return GRAPH_COLORS.node.selected
    if (hoveredNodeId === node.id) return GRAPH_COLORS.node.hover
    if (isolatedNodes.includes(node.id)) return GRAPH_COLORS.node.isolated
    return getNodeComponentColor(node.id)
  }, [selectedNodeId, hoveredNodeId, isolatedNodes, getNodeComponentColor])

  // Get edge stroke color
  const getEdgeStroke = useCallback((edge: GraphEdge): string => {
    if (hoveredEdgeId === edge.id) return GRAPH_COLORS.edge.hover
    return GRAPH_COLORS.edge.default
  }, [hoveredEdgeId])

  // Handle canvas click (on background, not on nodes/edges)
  const handleCanvasClick = useCallback((e: MouseEvent<SVGSVGElement>) => {
    // Check if click was on background elements (SVG, rect, text) not on nodes/edges
    const target = e.target as SVGElement
    const tagName = target.tagName.toLowerCase()
    
    // Allow clicks on: svg itself, rect (grid background), text (empty state message)
    // Ignore clicks on: circle (nodes), line (edges), g (groups)
    if (tagName === 'svg' || tagName === 'rect' || tagName === 'text' || tagName === 'path') {
      const coords = getSvgCoords(e)
      onCanvasClick(coords.x, coords.y)
    }
  }, [getSvgCoords, onCanvasClick])

  // Handle mouse down on node
  const handleNodeMouseDown = useCallback((e: MouseEvent, nodeId: string) => {
    e.stopPropagation()
    
    if (activeTool === 'select' || activeTool === 'addEdge') {
      setIsDragging(true)
      setDraggedNodeId(nodeId)
      onNodeDragStart(nodeId)
    }
  }, [activeTool, onNodeDragStart])

  // Handle mouse move
  const handleMouseMove = useCallback((e: MouseEvent<SVGSVGElement>) => {
    const coords = getSvgCoords(e)
    setMousePos(coords)

    if (isDragging && draggedNodeId) {
      onNodeDrag(draggedNodeId, coords.x, coords.y)
    }
  }, [getSvgCoords, isDragging, draggedNodeId, onNodeDrag])

  // Handle mouse up
  const handleMouseUp = useCallback(() => {
    if (isDragging) {
      setIsDragging(false)
      setDraggedNodeId(null)
      onNodeDragEnd()
    }
  }, [isDragging, onNodeDragEnd])

  // Handle node click
  const handleNodeClick = useCallback((e: MouseEvent, nodeId: string) => {
    e.stopPropagation()
    if (!isDragging) {
      onNodeClick(nodeId)
    }
  }, [isDragging, onNodeClick])

  // Handle node double click
  const handleNodeDoubleClick = useCallback((e: MouseEvent, nodeId: string) => {
    e.stopPropagation()
    onNodeDoubleClick(nodeId)
  }, [onNodeDoubleClick])

  // Handle edge click
  const handleEdgeClick = useCallback((e: MouseEvent, edgeId: string) => {
    e.stopPropagation()
    onEdgeClick(edgeId)
  }, [onEdgeClick])

  // Compute arrow marker path
  const renderArrowMarker = () => (
    <defs>
      <marker
        id="arrowhead"
        markerWidth={ARROW_SIZE}
        markerHeight={ARROW_SIZE}
        refX={ARROW_SIZE - 2}
        refY={ARROW_SIZE / 2}
        orient="auto"
      >
        <polygon
          points={`0 0, ${ARROW_SIZE} ${ARROW_SIZE / 2}, 0 ${ARROW_SIZE}`}
          fill={GRAPH_COLORS.edge.default}
        />
      </marker>
      <marker
        id="arrowhead-hover"
        markerWidth={ARROW_SIZE}
        markerHeight={ARROW_SIZE}
        refX={ARROW_SIZE - 2}
        refY={ARROW_SIZE / 2}
        orient="auto"
      >
        <polygon
          points={`0 0, ${ARROW_SIZE} ${ARROW_SIZE / 2}, 0 ${ARROW_SIZE}`}
          fill={GRAPH_COLORS.edge.hover}
        />
      </marker>
    </defs>
  )

  // Render edge with optional arrow
  const renderEdge = (edge: GraphEdge) => {
    const sourceNode = nodes.find((n) => n.id === edge.source)
    const targetNode = nodes.find((n) => n.id === edge.target)
    if (!sourceNode || !targetNode) return null

    // Calculate edge endpoints (offset from node center to edge of circle)
    const dx = targetNode.x - sourceNode.x
    const dy = targetNode.y - sourceNode.y
    const length = Math.sqrt(dx * dx + dy * dy)
    
    if (length === 0) return null

    const unitX = dx / length
    const unitY = dy / length

    // For directed graphs, offset the end point for the arrow
    const arrowOffset = graphType === 'orientat' ? ARROW_SIZE + 2 : 0
    
    const x1 = sourceNode.x + unitX * NODE_RADIUS
    const y1 = sourceNode.y + unitY * NODE_RADIUS
    const x2 = targetNode.x - unitX * (NODE_RADIUS + arrowOffset)
    const y2 = targetNode.y - unitY * (NODE_RADIUS + arrowOffset)

    const isHovered = hoveredEdgeId === edge.id
    const stroke = getEdgeStroke(edge)

    return (
      <g key={edge.id}>
        {/* Invisible wider line for easier clicking */}
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke="transparent"
          strokeWidth={16}
          style={{ cursor: activeTool === 'removeEdge' ? 'pointer' : 'default' }}
          onClick={(e) => handleEdgeClick(e, edge.id)}
          onMouseEnter={() => onEdgeHover(edge.id)}
          onMouseLeave={() => onEdgeHover(null)}
        />
        {/* Visible edge line */}
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={stroke}
          strokeWidth={isHovered ? EDGE_THICKNESS + 1 : EDGE_THICKNESS}
          markerEnd={graphType === 'orientat' ? (isHovered ? 'url(#arrowhead-hover)' : 'url(#arrowhead)') : undefined}
          style={{ pointerEvents: 'none' }}
        />
      </g>
    )
  }

  // Render edge creation preview
  const renderEdgePreview = () => {
    if (!edgeStartNodeId || !mousePos) return null

    const startNode = nodes.find((n) => n.id === edgeStartNodeId)
    if (!startNode) return null

    const dx = mousePos.x - startNode.x
    const dy = mousePos.y - startNode.y
    const length = Math.sqrt(dx * dx + dy * dy)
    
    if (length < NODE_RADIUS) return null

    const unitX = dx / length
    const unitY = dy / length

    const x1 = startNode.x + unitX * NODE_RADIUS
    const y1 = startNode.y + unitY * NODE_RADIUS

    return (
      <line
        x1={x1}
        y1={y1}
        x2={mousePos.x}
        y2={mousePos.y}
        stroke={GRAPH_COLORS.edge.hover}
        strokeWidth={EDGE_THICKNESS}
        strokeDasharray="5,5"
        style={{ pointerEvents: 'none' }}
        markerEnd={graphType === 'orientat' ? 'url(#arrowhead-hover)' : undefined}
      />
    )
  }

  // Render node
  const renderNode = (node: GraphNode) => {
    const fill = getNodeFill(node)
    const isSelected = selectedNodeId === node.id
    const isHovered = hoveredNodeId === node.id
    const isEdgeStart = edgeStartNodeId === node.id

    const cursor = 
      activeTool === 'removeNode' ? 'pointer' :
      activeTool === 'addEdge' ? 'crosshair' :
      'grab'

    return (
      <g
        key={node.id}
        transform={`translate(${node.x}, ${node.y})`}
        style={{ cursor }}
        onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
        onClick={(e) => handleNodeClick(e, node.id)}
        onDoubleClick={(e) => handleNodeDoubleClick(e, node.id)}
        onMouseEnter={() => onNodeHover(node.id)}
        onMouseLeave={() => onNodeHover(null)}
      >
        {/* Selection ring */}
        {(isSelected || isEdgeStart) && (
          <circle
            r={NODE_RADIUS + 4}
            fill="none"
            stroke={isEdgeStart ? GRAPH_COLORS.edge.hover : GRAPH_COLORS.node.selected}
            strokeWidth={2}
            strokeDasharray={isEdgeStart ? '4,4' : undefined}
          />
        )}
        {/* Main circle */}
        <circle
          r={NODE_RADIUS}
          fill={fill}
          stroke={isHovered ? GRAPH_COLORS.node.hover : 'white'}
          strokeWidth={2}
        />
        {/* Label */}
        <text
          textAnchor="middle"
          dominantBaseline="central"
          fill={GRAPH_COLORS.label.node}
          fontSize="14"
          fontWeight="600"
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          {node.label}
        </text>
      </g>
    )
  }

  // Get cursor for canvas
  const getCursor = (): string => {
    if (isDragging) return 'grabbing'
    switch (activeTool) {
      case 'addNode': return 'crosshair'
      case 'addEdge': return 'crosshair'
      case 'removeNode': return 'not-allowed'
      case 'removeEdge': return 'not-allowed'
      default: return 'default'
    }
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full bg-slate-50 rounded-lg overflow-hidden border border-gray-200"
    >
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        style={{ cursor: getCursor() }}
        onClick={handleCanvasClick}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {renderArrowMarker()}
        
        {/* Grid pattern */}
        <defs>
          <pattern
            id="grid"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke={GRAPH_COLORS.canvas.grid}
              strokeWidth="0.5"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />

        {/* Edges layer */}
        <g className="edges">
          {edges.map(renderEdge)}
          {renderEdgePreview()}
        </g>

        {/* Nodes layer */}
        <g className="nodes">
          {nodes.map(renderNode)}
        </g>

        {/* Empty state */}
        {nodes.length === 0 && (
          <text
            x="50%"
            y="50%"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#94a3b8"
            fontSize="16"
          >
            Click pe canvas pentru a adăuga noduri
          </text>
        )}
      </svg>
    </div>
  )
}

export default GraphCanvas
