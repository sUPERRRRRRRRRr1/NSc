import { BLOCK_TEMPLATES } from '../data/blockTemplates'
import { getCanonicalOrientations, quatAngle } from '../utils/rotationUtils'
import { allOrientations, voxelKey, shuffle } from '../utils/voxelUtils'

const VOXEL_COLOR = '#3a86ff'

function randomInt(n) { return Math.floor(Math.random() * n) }

function withColor(voxels) {
  return voxels.map(v => ({ ...v, color: VOXEL_COLOR }))
}

export function generatePart3Question() {
  const base = BLOCK_TEMPLATES[randomInt(BLOCK_TEMPLATES.length)]
  const orientations = getCanonicalOrientations()

  // Pick source and target quaternions that are sufficiently different
  const srcIdx = randomInt(orientations.length)
  const srcQ = orientations[srcIdx]

  let tgtIdx
  do {
    tgtIdx = randomInt(orientations.length)
  } while (tgtIdx === srcIdx || quatAngle(srcQ, orientations[tgtIdx]) < Math.PI / 4)
  const tgtQ = orientations[tgtIdx]

  // The correct answer is the base structure displayed with target orientation
  const correctVoxels = withColor(base)

  // Generate 4 wrong answers: different orientations or slightly different structures
  const wrongQuats = []
  const allOrients = getCanonicalOrientations()
  const shuffledOrients = shuffle([...allOrients])

  for (const q of shuffledOrients) {
    if (wrongQuats.length >= 4) break
    const angle = quatAngle(q, tgtQ)
    if (angle > Math.PI / 6) { // must be noticeably different
      wrongQuats.push(q)
    }
  }
  // Fallback: scan allOrients sequentially, skipping tgtQ and duplicates
  let fi = 0
  while (wrongQuats.length < 4 && fi < allOrients.length * 2) {
    const q = allOrients[fi % allOrients.length]
    fi++
    const isTgt = quatAngle(q, tgtQ) < 0.01
    const isDup = wrongQuats.some(wq => quatAngle(wq, q) < 0.01)
    if (!isTgt && !isDup) {
      wrongQuats.push(q)
    }
  }

  const correctEntry = { voxels: correctVoxels, quaternion: tgtQ, isCorrect: true }
  const wrongEntries = wrongQuats.slice(0, 4).map(q => ({
    voxels: correctVoxels,
    quaternion: q,
    isCorrect: false,
  }))

  const all = shuffle([correctEntry, ...wrongEntries].map((e, i) => ({ ...e, origIdx: i })))
  const correctIndex = all.findIndex(e => e.origIdx === 0)

  return {
    structure: withColor(base),
    sourceQuaternion: srcQ,
    answers: all.map(e => ({ voxels: e.voxels, quaternion: e.quaternion })),
    correctIndex,
  }
}
