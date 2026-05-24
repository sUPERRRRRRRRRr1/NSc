// Voxel grid operations for Parts 2, 3, 4

export function canonicalize(voxels) {
  if (!voxels.length) return []
  const minX = Math.min(...voxels.map(v => v.x))
  const minY = Math.min(...voxels.map(v => v.y))
  const minZ = Math.min(...voxels.map(v => v.z))
  const shifted = voxels.map(v => ({ x: v.x - minX, y: v.y - minY, z: v.z - minZ }))
  return shifted.sort((a, b) => a.x !== b.x ? a.x - b.x : a.y !== b.y ? a.y - b.y : a.z - b.z)
}

export function voxelKey(voxels) {
  return JSON.stringify(canonicalize(voxels).map(v => [v.x, v.y, v.z]))
}

export function rotY90(v) { return { x: v.z, y: v.y, z: -v.x } }
export function rotX90(v) { return { x: v.x, y: -v.z, z: v.y } }
export function rotZ90(v) { return { x: -v.y, y: v.x, z: v.z } }

export function applyRotation(voxels, rotFn) {
  return canonicalize(voxels.map(v => {
    const r = rotFn(v)
    return { x: r.x, y: r.y, z: r.z, color: v.color }
  }))
}

// Generate all 24 distinct orientations of a voxel set
export function allOrientations(voxels) {
  const seen = new Set()
  const results = []
  const rotations = [
    v => v,
    v => rotY90(v), v => rotY90(rotY90(v)), v => rotY90(rotY90(rotY90(v))),
    v => rotX90(v), v => rotX90(rotX90(v)), v => rotX90(rotX90(rotX90(v))),
    v => rotZ90(v), v => rotZ90(rotZ90(v)), v => rotZ90(rotZ90(rotZ90(v))),
    v => rotX90(rotY90(v)), v => rotY90(rotX90(v)),
    v => rotX90(rotX90(rotY90(v))), v => rotX90(rotX90(rotX90(rotY90(v)))),
    v => rotX90(rotY90(rotY90(v))), v => rotX90(rotY90(rotY90(rotY90(v)))),
    v => rotY90(rotX90(rotX90(v))), v => rotY90(rotY90(rotX90(v))),
    v => rotZ90(rotY90(v)), v => rotZ90(rotZ90(rotY90(v))),
    v => rotY90(rotZ90(v)), v => rotY90(rotY90(rotZ90(v))),
    v => rotX90(rotZ90(v)), v => rotZ90(rotX90(v)),
  ]

  for (const rot of rotations) {
    const rotated = applyRotation(voxels, rot)
    const key = voxelKey(rotated)
    if (!seen.has(key)) {
      seen.add(key)
      results.push({ voxels: rotated, rot })
    }
  }
  return results
}

export function isConnected(voxels) {
  if (voxels.length <= 1) return true
  const set = new Set(voxels.map(v => `${v.x},${v.y},${v.z}`))
  const visited = new Set()
  const queue = [voxels[0]]
  visited.add(`${voxels[0].x},${voxels[0].y},${voxels[0].z}`)
  const dirs = [
    [1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],
  ]
  while (queue.length) {
    const v = queue.shift()
    for (const [dx, dy, dz] of dirs) {
      const k = `${v.x+dx},${v.y+dy},${v.z+dz}`
      if (set.has(k) && !visited.has(k)) {
        visited.add(k)
        queue.push({ x: v.x+dx, y: v.y+dy, z: v.z+dz })
      }
    }
  }
  return visited.size === voxels.length
}

export function rand(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
