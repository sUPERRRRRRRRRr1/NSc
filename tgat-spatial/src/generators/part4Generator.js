import { BLOCK_TEMPLATES } from '../data/blockTemplates'
import { canonicalize, voxelKey, shuffle } from '../utils/voxelUtils'

const SEGMENT_COLORS = ['#e63946', '#2196f3', '#4caf50']

function randomInt(n) { return Math.floor(Math.random() * n) }

// Partition voxels into 3 colored segments via flood-fill from random seeds
function partitionIntoSegments(voxels) {
  const n = voxels.length
  if (n < 3) {
    return voxels.map((v, i) => ({ ...v, color: SEGMENT_COLORS[i % 3] }))
  }

  const segSize = Math.floor(n / 3)
  const segments = [[], [], []]
  const indices = shuffle([...Array(n).keys()])

  for (let i = 0; i < n; i++) {
    const seg = i < segSize ? 0 : i < segSize * 2 ? 1 : 2
    segments[seg].push(voxels[indices[i]])
  }

  return [
    ...segments[0].map(v => ({ ...v, color: SEGMENT_COLORS[0] })),
    ...segments[1].map(v => ({ ...v, color: SEGMENT_COLORS[1] })),
    ...segments[2].map(v => ({ ...v, color: SEGMENT_COLORS[2] })),
  ]
}

function swapColors(voxels) {
  const colors = [...SEGMENT_COLORS]
  const [i, j] = [randomInt(3), randomInt(3)]
  if (i === j) return voxels.map(v =>
    v.color === colors[0] ? { ...v, color: colors[1] } : v.color === colors[1] ? { ...v, color: colors[0] } : v
  )
  return voxels.map(v => {
    if (v.color === colors[i]) return { ...v, color: colors[j] }
    if (v.color === colors[j]) return { ...v, color: colors[i] }
    return v
  })
}

function translateSegment(voxels, colorIdx, dx, dy, dz) {
  return voxels.map(v =>
    v.color === SEGMENT_COLORS[colorIdx]
      ? { ...v, x: v.x + dx, y: v.y + dy, z: v.z + dz }
      : v
  )
}

export function generatePart4Question() {
  let base = BLOCK_TEMPLATES[randomInt(BLOCK_TEMPLATES.length)]
  // Ensure at least 6 voxels
  if (base.length < 6) base = BLOCK_TEMPLATES.find(t => t.length >= 6) || base

  const correct = partitionIntoSegments(canonicalize(base))
  const correctKey = voxelKey(correct)

  const wrongVariants = []
  const seenKeys = new Set([correctKey])

  // Variant 1: swap two segment colors
  const w1 = swapColors(correct)
  if (!seenKeys.has(voxelKey(w1))) { wrongVariants.push(w1); seenKeys.add(voxelKey(w1)) }

  // Variant 2: translate one segment by 1 unit (gap in the shape)
  const w2 = translateSegment(correct, 0, 1, 0, 0)
  if (!seenKeys.has(voxelKey(w2))) { wrongVariants.push(w2); seenKeys.add(voxelKey(w2)) }

  // Variant 3: translate different segment
  const w3 = translateSegment(correct, 1, 0, 0, 1)
  if (!seenKeys.has(voxelKey(w3))) { wrongVariants.push(w3); seenKeys.add(voxelKey(w3)) }

  // Variant 4: rotate color assignment
  const w4 = correct.map(v => {
    const ci = SEGMENT_COLORS.indexOf(v.color)
    return { ...v, color: SEGMENT_COLORS[(ci + 1) % 3] }
  })
  if (!seenKeys.has(voxelKey(w4))) { wrongVariants.push(w4); seenKeys.add(voxelKey(w4)) }

  // Fill missing wrong answers if needed (with dedup to avoid identical tiles)
  let fallbackAttempts = 0
  while (wrongVariants.length < 4 && fallbackAttempts < 60) {
    fallbackAttempts++
    const candidate = swapColors(correct)
    const k = voxelKey(candidate)
    if (!seenKeys.has(k)) {
      seenKeys.add(k)
      wrongVariants.push(candidate)
    }
  }
  // Last resort: duplicate an existing wrong variant (extremely rare)
  while (wrongVariants.length < 4) {
    wrongVariants.push(wrongVariants[0])
  }

  const all = [correct, ...wrongVariants.slice(0, 4)]
  const shuffled = shuffle(all.map((v, i) => ({ voxels: v, origIdx: i })))
  const correctIndex = shuffled.findIndex(e => e.origIdx === 0)

  return {
    segments: correct,
    answers: shuffled.map(e => e.voxels),
    correctIndex,
  }
}
