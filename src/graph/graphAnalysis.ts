/**
 * Graph Analysis Engine
 * Pure functions for computing graph properties
 * Aligned with Romanian Bacalaureat curriculum terminology
 */

import type {
  GraphNode,
  GraphEdge,
  GraphType,
  NodeDegree,
  ConnectedComponent,
  Chain,
  Cycle,
} from './types'

// === Degree Computations ===

/**
 * Compute degrees for all nodes
 * - For neorientat: grad = number of incident edges
 * - For orientat: gradIntern (in-degree), gradExtern (out-degree)
 */
export function computeDegrees(
  nodes: GraphNode[],
  edges: GraphEdge[],
  graphType: GraphType
): NodeDegree[] {
  const degrees: NodeDegree[] = nodes.map((node) => ({
    nodeId: node.id,
    label: node.label,
    gradIntern: 0,
    gradExtern: 0,
    grad: 0,
  }))

  const degreeMap = new Map(degrees.map((d) => [d.nodeId, d]))

  for (const edge of edges) {
    const sourceDegree = degreeMap.get(edge.source)
    const targetDegree = degreeMap.get(edge.target)

    if (graphType === 'neorientat') {
      // Undirected: both endpoints get +1 degree
      if (sourceDegree) sourceDegree.grad++
      if (targetDegree) targetDegree.grad++
    } else {
      // Directed: source gets out-degree, target gets in-degree
      if (sourceDegree) {
        sourceDegree.gradExtern++
        sourceDegree.grad++
      }
      if (targetDegree) {
        targetDegree.gradIntern++
        targetDegree.grad++
      }
    }
  }

  return degrees
}

// === Isolated Nodes ===

/**
 * Find all isolated nodes (nodes with degree 0)
 * Romanian: noduri izolate
 */
export function findIsolatedNodes(degrees: NodeDegree[]): string[] {
  return degrees.filter((d) => d.grad === 0).map((d) => d.nodeId)
}

// === Connected Components ===

/**
 * Find all connected components using BFS
 * Romanian: componente conexe
 * Works for both neorientat and orientat (treating as undirected for connectivity)
 */
export function findConnectedComponents(
  nodes: GraphNode[],
  edges: GraphEdge[]
): ConnectedComponent[] {
  if (nodes.length === 0) return []

  // Build adjacency list (undirected for connectivity)
  const adjacency = new Map<string, Set<string>>()
  for (const node of nodes) {
    adjacency.set(node.id, new Set())
  }

  for (const edge of edges) {
    adjacency.get(edge.source)?.add(edge.target)
    adjacency.get(edge.target)?.add(edge.source)
  }

  const visited = new Set<string>()
  const components: ConnectedComponent[] = []
  let componentId = 1

  for (const node of nodes) {
    if (visited.has(node.id)) continue

    // BFS to find all nodes in this component
    const component: string[] = []
    const queue: string[] = [node.id]
    visited.add(node.id)

    while (queue.length > 0) {
      const current = queue.shift()!
      component.push(current)

      const neighbors = adjacency.get(current) || new Set()
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor)
          queue.push(neighbor)
        }
      }
    }

    components.push({
      id: componentId++,
      nodeIds: component,
    })
  }

  return components
}

// === Maximum Edges ===

/**
 * Compute maximum possible edges for a graph
 * - Neorientat: n(n-1)/2
 * - Orientat: n(n-1)
 */
export function computeMaxEdges(n: number, graphType: GraphType): number {
  if (n <= 1) return 0
  const pairs = n * (n - 1)
  return graphType === 'neorientat' ? pairs / 2 : pairs
}

// === Chain Detection ===

/**
 * Find all simple chains (paths) up to a certain length
 * Romanian: lanțuri simple
 * A chain is a sequence of distinct nodes connected by edges
 * Limited to prevent exponential blowup
 */
export function findChains(
  nodes: GraphNode[],
  edges: GraphEdge[],
  graphType: GraphType,
  maxLength: number = 4,
  maxResults: number = 20
): Chain[] {
  if (nodes.length === 0 || edges.length === 0) return []

  const adjacency = buildAdjacencyList(nodes, edges, graphType)
  const chains: Chain[] = []
  let chainId = 0

  // DFS from each node to find chains
  function dfs(
    path: string[],
    visited: Set<string>
  ) {
    if (chains.length >= maxResults) return
    
    // Add this path as a chain if it has at least 2 nodes (1 edge)
    if (path.length >= 2) {
      chains.push({
        id: `chain-${++chainId}`,
        nodeIds: [...path],
        isSimple: true, // By construction, no repeated nodes
        length: path.length - 1,
      })
    }

    if (path.length > maxLength) return

    const current = path[path.length - 1]
    const neighbors = adjacency.get(current) || []

    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor)
        path.push(neighbor)
        dfs(path, visited)
        path.pop()
        visited.delete(neighbor)
      }
    }
  }

  for (const node of nodes) {
    if (chains.length >= maxResults) break
    const visited = new Set([node.id])
    dfs([node.id], visited)
  }

  return chains
}

// === Cycle Detection ===

/**
 * Find all simple cycles up to a certain length
 * Romanian: cicluri simple
 * A simple cycle has no repeated nodes except first = last
 */
export function findCycles(
  nodes: GraphNode[],
  edges: GraphEdge[],
  graphType: GraphType,
  maxLength: number = 6,
  maxResults: number = 10
): Cycle[] {
  if (nodes.length < 3 || edges.length < 3) return []

  const adjacency = buildAdjacencyList(nodes, edges, graphType)
  const cycles: Cycle[] = []
  const foundCycles = new Set<string>() // To avoid duplicates
  let cycleId = 0

  function dfs(
    startNode: string,
    path: string[],
    visited: Set<string>
  ) {
    if (cycles.length >= maxResults) return

    const current = path[path.length - 1]
    const neighbors = adjacency.get(current) || []

    for (const neighbor of neighbors) {
      // Found a cycle back to start
      if (neighbor === startNode && path.length >= 3) {
        // Normalize cycle to avoid duplicates (smallest node first, sorted direction)
        const cycleNodes = [...path]
        const normalizedKey = normalizeCycle(cycleNodes, graphType)
        
        if (!foundCycles.has(normalizedKey)) {
          foundCycles.add(normalizedKey)
          cycles.push({
            id: `cycle-${++cycleId}`,
            nodeIds: [...cycleNodes, startNode],
            isSimple: true,
            length: cycleNodes.length,
          })
        }
      }
      // Continue DFS
      else if (!visited.has(neighbor) && path.length < maxLength) {
        visited.add(neighbor)
        path.push(neighbor)
        dfs(startNode, path, visited)
        path.pop()
        visited.delete(neighbor)
      }
    }
  }

  // Start DFS from each node
  for (const node of nodes) {
    if (cycles.length >= maxResults) break
    const visited = new Set([node.id])
    dfs(node.id, [node.id], visited)
  }

  return cycles
}

// === Helper Functions ===

/**
 * Build adjacency list for graph traversal
 */
function buildAdjacencyList(
  nodes: GraphNode[],
  edges: GraphEdge[],
  graphType: GraphType
): Map<string, string[]> {
  const adjacency = new Map<string, string[]>()
  
  for (const node of nodes) {
    adjacency.set(node.id, [])
  }

  for (const edge of edges) {
    adjacency.get(edge.source)?.push(edge.target)
    if (graphType === 'neorientat') {
      adjacency.get(edge.target)?.push(edge.source)
    }
  }

  return adjacency
}

/**
 * Normalize cycle representation to detect duplicates
 * For undirected: rotate to smallest, check both directions
 * For directed: just rotate to smallest
 */
function normalizeCycle(nodes: string[], graphType: GraphType): string {
  if (nodes.length === 0) return ''

  // Find index of smallest node
  let minIdx = 0
  for (let i = 1; i < nodes.length; i++) {
    if (nodes[i] < nodes[minIdx]) {
      minIdx = i
    }
  }

  // Rotate so smallest is first
  const rotated = [...nodes.slice(minIdx), ...nodes.slice(0, minIdx)]
  
  if (graphType === 'neorientat') {
    // For undirected, also check reverse
    const reversed = [rotated[0], ...rotated.slice(1).reverse()]
    const forwardKey = rotated.join('->')
    const reverseKey = reversed.join('->')
    return forwardKey < reverseKey ? forwardKey : reverseKey
  }

  return rotated.join('->')
}

// === Graph Validation ===

/**
 * Check if an edge already exists between two nodes
 */
export function edgeExists(
  edges: GraphEdge[],
  source: string,
  target: string,
  graphType: GraphType
): boolean {
  for (const edge of edges) {
    if (edge.source === source && edge.target === target) {
      return true
    }
    // For undirected graphs, also check reverse
    if (graphType === 'neorientat' && edge.source === target && edge.target === source) {
      return true
    }
  }
  return false
}

/**
 * Check if adding an edge would create a self-loop
 */
export function isSelfLoop(source: string, target: string): boolean {
  return source === target
}

// === Statistics ===

/**
 * Compute sum of all degrees
 * For any graph: Σdeg(v) = 2m (handshaking lemma)
 */
export function sumDegrees(degrees: NodeDegree[]): number {
  return degrees.reduce((sum, d) => sum + d.grad, 0)
}

/**
 * Check if graph is connected (has exactly one connected component with all nodes)
 */
export function isConnected(
  nodes: GraphNode[],
  components: ConnectedComponent[]
): boolean {
  if (nodes.length === 0) return true
  return components.length === 1 && components[0].nodeIds.length === nodes.length
}

/**
 * Check if graph is a tree (connected and m = n - 1)
 */
export function isTree(
  nodes: GraphNode[],
  edges: GraphEdge[],
  components: ConnectedComponent[]
): boolean {
  if (nodes.length === 0) return true
  return isConnected(nodes, components) && edges.length === nodes.length - 1
}

/**
 * Check if graph is complete
 */
export function isComplete(
  nodes: GraphNode[],
  edges: GraphEdge[],
  graphType: GraphType
): boolean {
  const maxEdges = computeMaxEdges(nodes.length, graphType)
  return edges.length === maxEdges
}
