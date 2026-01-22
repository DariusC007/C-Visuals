/**
 * Graph Visual Playground Types
 * Romanian terminology aligned with Bacalaureat curriculum
 */

// === Core Graph Types ===

export type GraphType = 'neorientat' | 'orientat'

export interface GraphNode {
  id: string
  label: string
  x: number
  y: number
}

export interface GraphEdge {
  id: string
  source: string // Node ID
  target: string // Node ID
  label?: string
}

// === Computed Properties ===

export interface NodeDegree {
  nodeId: string
  label: string
  gradIntern: number // In-degree (for oriented graphs)
  gradExtern: number // Out-degree (for oriented graphs)
  grad: number       // Total degree
}

export interface ConnectedComponent {
  id: number
  nodeIds: string[]
}

export interface Chain {
  id: string
  nodeIds: string[]
  isSimple: boolean // No repeated nodes
  length: number    // Number of edges
}

export interface Cycle {
  id: string
  nodeIds: string[]
  isSimple: boolean // No repeated nodes except first=last
  length: number    // Number of edges
}

// === Knowledge Toggles ===

export interface KnowledgeToggles {
  grade: boolean           // Show degrees
  noduriIzolate: boolean   // Show isolated nodes
  componenteConexe: boolean // Show connected components
  lanturi: boolean         // Show chains
  cicluri: boolean         // Show cycles
}

// === Graph State ===

export interface GraphState {
  // Core data
  nodes: GraphNode[]
  edges: GraphEdge[]
  graphType: GraphType
  
  // Computed properties (auto-calculated)
  degrees: NodeDegree[]
  isolatedNodes: string[] // Node IDs with degree 0
  connectedComponents: ConnectedComponent[]
  chains: Chain[]
  cycles: Cycle[]
  
  // Formulas
  n: number // Number of nodes
  m: number // Number of edges
  maxEdges: number // Max possible edges
}

// === Tool Types ===

export type GraphTool = 
  | 'select'      // Select and move nodes
  | 'addNode'     // Add new node
  | 'addEdge'     // Add edge between nodes
  | 'removeNode'  // Remove node (and its edges)
  | 'removeEdge'  // Remove edge

export interface ToolState {
  activeTool: GraphTool
  selectedNodeId: string | null
  edgeStartNodeId: string | null // For edge creation
  hoveredNodeId: string | null
  hoveredEdgeId: string | null
}

// === Canvas State ===

export interface CanvasState {
  width: number
  height: number
  zoom: number
  panX: number
  panY: number
  isDragging: boolean
  draggedNodeId: string | null
}

// === UI Constants ===

export const NODE_RADIUS = 24
export const EDGE_THICKNESS = 2
export const ARROW_SIZE = 12
export const HIT_TOLERANCE = 8

// === Romanian Labels ===

export const ROMANIAN_LABELS = {
  // Graph types
  neorientat: 'Graf neorientat',
  orientat: 'Graf orientat',
  
  // Elements
  nod: 'Nod',
  noduri: 'Noduri',
  muchie: 'Muchie',
  muchii: 'Muchii',
  arc: 'Arc',
  arce: 'Arce',
  
  // Degrees
  grad: 'Grad',
  gradIntern: 'Grad intern (d⁻)',
  gradExtern: 'Grad extern (d⁺)',
  
  // Properties
  nodIzolat: 'Nod izolat',
  noduriIzolate: 'Noduri izolate',
  componentaConeza: 'Componentă conexă',
  componenteConexe: 'Componente conexe',
  lant: 'Lanț',
  lanturi: 'Lanțuri',
  ciclu: 'Ciclu',
  cicluri: 'Cicluri',
  
  // Tools
  selecteaza: 'Selectează',
  adaugaNod: 'Adaugă nod',
  adaugaMuchie: 'Adaugă muchie',
  adaugaArc: 'Adaugă arc',
  stergeNod: 'Șterge nod',
  stergeMuchie: 'Șterge muchie',
  stergeArc: 'Șterge arc',
  
  // Knowledge sections
  formule: 'Formule',
  proprietati: 'Proprietăți',
  
  // Actions
  sterge: 'Șterge',
  reseteaza: 'Resetează',
  genereaza: 'Generează',
} as const

// === Color Scheme ===

export const GRAPH_COLORS = {
  node: {
    default: '#3b82f6',      // primary-500
    selected: '#1d4ed8',      // primary-700
    hover: '#60a5fa',         // primary-400
    isolated: '#ef4444',      // error-500
  },
  edge: {
    default: '#6b7280',       // gray-500
    selected: '#1d4ed8',      // primary-700
    hover: '#3b82f6',         // primary-500
  },
  component: [
    '#3b82f6', // Blue
    '#22c55e', // Green
    '#f59e0b', // Amber
    '#ef4444', // Red
    '#8b5cf6', // Purple
    '#ec4899', // Pink
    '#06b6d4', // Cyan
    '#f97316', // Orange
  ],
  label: {
    node: '#ffffff',
    edge: '#374151',          // gray-700
  },
  canvas: {
    background: '#f8fafc',    // slate-50
    grid: '#e2e8f0',          // slate-200
  },
} as const

// === Default State Factories ===

export function createDefaultGraphState(): GraphState {
  return {
    nodes: [],
    edges: [],
    graphType: 'neorientat',
    degrees: [],
    isolatedNodes: [],
    connectedComponents: [],
    chains: [],
    cycles: [],
    n: 0,
    m: 0,
    maxEdges: 0,
  }
}

export function createDefaultToolState(): ToolState {
  return {
    activeTool: 'select',
    selectedNodeId: null,
    edgeStartNodeId: null,
    hoveredNodeId: null,
    hoveredEdgeId: null,
  }
}

export function createDefaultCanvasState(width = 800, height = 600): CanvasState {
  return {
    width,
    height,
    zoom: 1,
    panX: 0,
    panY: 0,
    isDragging: false,
    draggedNodeId: null,
  }
}

export function createDefaultKnowledgeToggles(): KnowledgeToggles {
  return {
    grade: true,
    noduriIzolate: true,
    componenteConexe: false,
    lanturi: false,
    cicluri: false,
  }
}

// === Utility Types ===

export interface Point {
  x: number
  y: number
}

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}
