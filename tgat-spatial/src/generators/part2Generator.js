import { BLOCK_TEMPLATES } from '../data/blockTemplates'
import { allOrientations, voxelKey, isConnected, shuffle } from '../utils/voxelUtils'

const VOXEL_COLOR = '#3a86ff'

function randomInt(n) { return Math.floor(Math.random() * n) }

function withColor(voxels, color = VOXEL_COLOR) {
  return voxels.map(v => ({ ...v, color }))
}

function mutateDifferent(base) {
  const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]
  const baseSet = new Set(base.map(v => `${v.x},${v.y},${v.z}`))
  const allOrients = allOrientations(base)
  const baseKeys = new Set(allOrients.map(o => voxelKey(o.voxels)))

  // Try adding a voxel
  for (let attempt = 0; attempt < 50; attempt++) {
    const v = base[randomInt(base.length)]
    const dir = dirs[randomInt(6)]
    const candidate = { x: v.x + dir[0], y: v.y + dir[1], z: v.z + dir[2] }
    const k = `${candidate.x},${candidate.y},${candidate.z}`
    if (!baseSet.has(k)) {
      const mutated = [...base, candidate]
      if (!baseKeys.has(voxelKey(mutated))) return mutated
    }
  }

  // Try removing a voxel (maintain connectivity)
  const indices = shuffle([...Array(base.length).keys()])
  for (const i of indices) {
    const mutated = base.filter((_, idx) => idx !== i)
    if (isConnected(mutated) && !baseKeys.has(voxelKey(mutated))) return mutated
  }

  // Fallback: rotate + add
  const rotated = allOrients[randomInt(allOrients.length)].voxels
  const rSet = new Set(rotated.map(v => `${v.x},${v.y},${v.z}`))
  const rv = rotated[randomInt(rotated.length)]
  const dir = dirs[randomInt(6)]
  const nc = { x: rv.x + dir[0], y: rv.y + dir[1], z: rv.z + dir[2] }
  if (!rSet.has(`${nc.x},${nc.y},${nc.z}`)) return [...rotated, nc]
  return [...rotated, { x: nc.x + 1, y: nc.y, z: nc.z }]
}

export function generatePart2Question() {
  const templateIdx = randomInt(BLOCK_TEMPLATES.length)
  const base = BLOCK_TEMPLATES[templateIdx]
  const orients = allOrientations(base)

  // Pick 4 distinct orientations (extract .voxels from each orientation object)
  const picked = shuffle(orients).slice(0, 4).map(o => o.voxels)
  while (picked.length < 4) picked.push(orients[picked.length % orients.length].voxels)

  const differentVoxels = mutateDifferent(base)

  const differentIdx = randomInt(5)
  const options = []
  let pickIdx = 0
  for (let i = 0; i < 5; i++) {
    if (i === differentIdx) {
      options.push(withColor(differentVoxels, '#ff6b6b'))
    } else {
      options.push(withColor(picked[pickIdx++ % picked.length], VOXEL_COLOR))
    }
  }

  return { options, correctIndex: differentIdx }
}
