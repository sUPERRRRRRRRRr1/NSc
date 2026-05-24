import * as THREE from 'three'

// Derive the sharedEdge string from parent/child grid positions.
// Two faces are adjacent in the net iff |dcol|+|drow| === 1.
function sharedEdgeBetween(parentCell, childCell) {
  const dCol = childCell.col - parentCell.col
  const dRow = childCell.row - parentCell.row
  if (dCol === 1 && dRow === 0) return 'right'
  if (dCol === -1 && dRow === 0) return 'left'
  if (dCol === 0 && dRow === 1) return 'bottom'
  if (dCol === 0 && dRow === -1) return 'top'
  return null
}

// BFS from rootIdx over cell adjacency to produce a foldTree-shaped array:
//   result[rootIdx] === null, result[i] === { parent, sharedEdge } for others.
// Assumes the cells form a single connected hexomino (which all valid cube
// nets do); any unreachable face would end up with null and crash later — but
// that can't happen for a valid net.
export function buildFoldTreeFromRoot(cells, rootIdx) {
  const n = cells.length
  const result = new Array(n).fill(null)
  const visited = new Array(n).fill(false)
  visited[rootIdx] = true
  const queue = [rootIdx]
  while (queue.length) {
    const u = queue.shift()
    for (let v = 0; v < n; v++) {
      if (visited[v]) continue
      const edge = sharedEdgeBetween(cells[u], cells[v])
      if (edge) {
        result[v] = { parent: u, sharedEdge: edge }
        visited[v] = true
        queue.push(v)
      }
    }
  }
  return result
}

// Build fold tree data for animation
// Returns array of FoldNode indexed by faceIdx
// Each node has: pivotOffsetFromParent, foldAxis, targetAngle, meshOffsetFromPivot
// rootIdx defaults to 0 (uses net.foldTree as-is). Pass any other index to
// rebuild the spanning tree dynamically from cell adjacency, so any face can
// be made the immovable base — used by the manual interactive fold mode.
export function buildFoldTree(net, rootIdx = 0) {
  const { cells } = net
  const foldTree =
    rootIdx === 0 && net.foldTree
      ? net.foldTree
      : buildFoldTreeFromRoot(cells, rootIdx)
  const nodes = new Array(6).fill(null)

  for (let i = 0; i < 6; i++) {
    if (i === rootIdx) continue
    const { parent, sharedEdge } = foldTree[i]
    const parentCell = cells[parent]
    const myCell = cells[i]

    // Net coordinates: col → +X, row → +Z (Y is flat plane = 0)
    const parentCenter = new THREE.Vector3(parentCell.col, 0, parentCell.row)
    const myCenter = new THREE.Vector3(myCell.col, 0, myCell.row)

    let pivotWorld, foldAxis, targetAngle

    switch (sharedEdge) {
      case 'right':
        pivotWorld = parentCenter.clone().add(new THREE.Vector3(0.5, 0, 0))
        foldAxis = new THREE.Vector3(0, 0, 1)
        targetAngle = Math.PI / 2
        break
      case 'left':
        pivotWorld = parentCenter.clone().add(new THREE.Vector3(-0.5, 0, 0))
        foldAxis = new THREE.Vector3(0, 0, -1)
        targetAngle = Math.PI / 2
        break
      case 'bottom':
        pivotWorld = parentCenter.clone().add(new THREE.Vector3(0, 0, 0.5))
        foldAxis = new THREE.Vector3(-1, 0, 0)
        targetAngle = Math.PI / 2
        break
      case 'top':
        pivotWorld = parentCenter.clone().add(new THREE.Vector3(0, 0, -0.5))
        foldAxis = new THREE.Vector3(1, 0, 0)
        targetAngle = Math.PI / 2
        break
      default:
        break
    }

    // pivotOffsetFromParent: pivot position relative to parent face center
    const pivotOffsetFromParent = pivotWorld.clone().sub(parentCenter)

    // meshOffsetFromPivot: this face's center relative to pivot (in un-folded net space)
    const meshOffsetFromPivot = myCenter.clone().sub(pivotWorld)

    nodes[i] = {
      faceIdx: i,
      parentIdx: parent,
      pivotOffsetFromParent,
      foldAxis,
      targetAngle,
      meshOffsetFromPivot,
      depth: getDepth(foldTree, i),
    }
  }

  return nodes
}

function getDepth(foldTree, idx) {
  let depth = 0
  let current = idx
  while (foldTree[current] !== null) {
    current = foldTree[current].parent
    depth++
  }
  return depth
}

export function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

// ── Net validation & face-mapping computation ────────────────────────────────
// Simulates a full fold and reports which cube face direction each net face
// occupies. Returns null if the net does NOT fold to a valid cube (face collision).
function rotateRodrigues(v, axis, angle) {
  const c = Math.cos(angle), s = Math.sin(angle)
  const [ax, ay, az] = axis
  const dot = ax * v[0] + ay * v[1] + az * v[2]
  return [
    v[0] * c + (ay * v[2] - az * v[1]) * s + ax * dot * (1 - c),
    v[1] * c + (az * v[0] - ax * v[2]) * s + ay * dot * (1 - c),
    v[2] * c + (ax * v[1] - ay * v[0]) * s + az * dot * (1 - c),
  ]
}

function pivotAxisFor(sharedEdge) {
  switch (sharedEdge) {
    case 'right':  return { off: [0.5, 0, 0],  axis: [0, 0, 1] }
    case 'left':   return { off: [-0.5, 0, 0], axis: [0, 0, -1] }
    case 'bottom': return { off: [0, 0, 0.5],  axis: [-1, 0, 0] }
    case 'top':    return { off: [0, 0, -0.5], axis: [1, 0, 0] }
  }
}

function classifyDirection(p) {
  const eps = 0.05
  if (Math.abs(p[0]) < eps && Math.abs(p[1]) < eps && Math.abs(p[2]) < eps) return '-Y'
  if (Math.abs(p[0]) < eps && Math.abs(p[1] - 1) < eps && Math.abs(p[2]) < eps) return '+Y'
  if (Math.abs(p[0] - 0.5) < eps && Math.abs(p[1] - 0.5) < eps && Math.abs(p[2]) < eps) return '+X'
  if (Math.abs(p[0] + 0.5) < eps && Math.abs(p[1] - 0.5) < eps && Math.abs(p[2]) < eps) return '-X'
  if (Math.abs(p[0]) < eps && Math.abs(p[1] - 0.5) < eps && Math.abs(p[2] - 0.5) < eps) return '+Z'
  if (Math.abs(p[0]) < eps && Math.abs(p[1] - 0.5) < eps && Math.abs(p[2] + 0.5) < eps) return '-Z'
  return null
}

// Returns array of 6 direction strings (one per face index), or null if invalid.
export function computeCubeFaceMapping(net) {
  const { cells, foldTree } = net
  const mapping = new Array(6)

  for (let i = 0; i < 6; i++) {
    if (foldTree[i] === null) {
      mapping[i] = '-Y'
      continue
    }
    // Build chain root → ... → i
    const chain = []
    let c = i
    while (foldTree[c] !== null) {
      chain.push(c)
      c = foldTree[c].parent
    }
    chain.reverse()

    let p = [0, 0, 0]  // face's mesh center, in its own local frame
    // Walk down the chain, applying transforms from leaf up to root
    for (let k = chain.length - 1; k >= 0; k--) {
      const faceIdx = chain[k]
      const { parent, sharedEdge } = foldTree[faceIdx]
      const { off: pivotOff, axis } = pivotAxisFor(sharedEdge)
      const myCell = cells[faceIdx]
      const parentCell = cells[parent]
      const pivotWorld = [parentCell.col + pivotOff[0], pivotOff[1], parentCell.row + pivotOff[2]]
      const meshOff = [myCell.col - pivotWorld[0], -pivotWorld[1], myCell.row - pivotWorld[2]]

      const inPivot = [meshOff[0] + p[0], meshOff[1] + p[1], meshOff[2] + p[2]]
      const rotated = rotateRodrigues(inPivot, axis, Math.PI / 2)
      p = [pivotOff[0] + rotated[0], pivotOff[1] + rotated[1], pivotOff[2] + rotated[2]]
    }
    const dir = classifyDirection(p)
    if (!dir) return null  // unclassified — invalid net
    mapping[i] = dir
  }
  // Verify all 6 directions are unique
  if (new Set(mapping).size !== 6) return null
  return mapping
}

export function isValidNet(net) {
  return computeCubeFaceMapping(net) !== null
}
