// Edge geometry for a flat cube net laid out in grid coords.
// Each cell occupies a unit square centred on (col, row); its four sides are
// 'top' (row-0.5), 'bottom' (row+0.5), 'left' (col-0.5), 'right' (col+0.5).
//
// An edge is INTERNAL (fold line) if the adjacent grid slot also holds a
// face cell; otherwise it is EXTERNAL (the net's outer silhouette). Real
// TGAT papers draw internals dashed and externals solid.

function hasCellAt(cells, col, row) {
  return cells.some(c => c.col === col && c.row === row)
}

// Returns an array of { points: [[x,z],[x,z]], kind: 'solid' | 'dashed' }
// describing every edge segment for the net, with positions centred on the
// origin (subtract centerX/centerZ before plotting).
//
//   - Each cell contributes 4 segments — internal edges therefore appear
//     twice (once from each neighbour) and overlap perfectly, which is fine
//     for line rendering. Dedup is unnecessary at this scale (6 cells max).
export function getNetEdgeSegments(cells, centerX, centerZ) {
  const segments = []
  for (const cell of cells) {
    const x = cell.col - centerX
    const z = cell.row - centerZ
    const x0 = x - 0.5
    const x1 = x + 0.5
    const z0 = z - 0.5
    const z1 = z + 0.5

    // top  (smaller row neighbour)
    segments.push({
      points: [[x0, z0], [x1, z0]],
      kind: hasCellAt(cells, cell.col, cell.row - 1) ? 'dashed' : 'solid',
    })
    // bottom (larger row neighbour)
    segments.push({
      points: [[x0, z1], [x1, z1]],
      kind: hasCellAt(cells, cell.col, cell.row + 1) ? 'dashed' : 'solid',
    })
    // left (smaller col neighbour)
    segments.push({
      points: [[x0, z0], [x0, z1]],
      kind: hasCellAt(cells, cell.col - 1, cell.row) ? 'dashed' : 'solid',
    })
    // right (larger col neighbour)
    segments.push({
      points: [[x1, z0], [x1, z1]],
      kind: hasCellAt(cells, cell.col + 1, cell.row) ? 'dashed' : 'solid',
    })
  }
  return segments
}
