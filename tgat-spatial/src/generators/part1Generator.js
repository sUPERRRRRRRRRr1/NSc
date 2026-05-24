import { CUBE_NETS } from '../data/cubeNets'
import { PATTERN_SETS } from '../data/facePatterns'
import { shuffle } from '../utils/voxelUtils'
import { computeCubeFaceMapping } from '../utils/foldTree'

function randomInt(n) { return Math.floor(Math.random() * n) }

// Pre-compute and filter to only nets that actually fold into a valid cube.
// Each entry gets its cubeFaceMapping replaced with the geometrically-correct one.
const VALID_NETS = CUBE_NETS
  .map(n => {
    const mapping = computeCubeFaceMapping(n)
    return mapping ? { ...n, cubeFaceMapping: mapping } : null
  })
  .filter(Boolean)

if (VALID_NETS.length === 0) {
  console.error('No valid cube nets found! Check cubeNets.js')
}

// Difficulty net buckets, keyed by net id. Anything not listed here falls
// back to medium so the generator never crashes if cubeNets.js gains a new
// entry that we forgot to classify.
const EASY_NET_IDS = new Set([0, 1])     // cross + simple T-shape
const HARD_NET_IDS = new Set([7, 8, 9])  // zigzag / staircase variants

function netsForDifficulty(diff) {
  if (diff === 'easy') {
    const easy = VALID_NETS.filter(n => EASY_NET_IDS.has(n.id))
    return easy.length > 0 ? easy : VALID_NETS
  }
  if (diff === 'hard') {
    const hard = VALID_NETS.filter(n => HARD_NET_IDS.has(n.id))
    return hard.length > 0 ? hard : VALID_NETS
  }
  // medium = everything not in easy/hard buckets, fallback to all
  const medium = VALID_NETS.filter(n => !EASY_NET_IDS.has(n.id) && !HARD_NET_IDS.has(n.id))
  return medium.length > 0 ? medium : VALID_NETS
}

// Pick `count` patterns from the active pattern set. Easy difficulty reuses
// patterns; medium/hard use all distinct. Hard also rotates two faces.
function pickPatterns(count, setName, difficulty) {
  const set = PATTERN_SETS[setName] || PATTERN_SETS.color
  const types = shuffle([...set.types])
  const colors = shuffle([...set.colorPairs])
  const distinctCount = difficulty === 'easy' ? Math.min(4, types.length) : count

  const patterns = []
  for (let i = 0; i < count; i++) {
    const t = types[i % distinctCount]
    const c = colors[i % colors.length]
    patterns.push({ type: t, bg: c[0], fg: c[1], rotation: 0 })
  }

  if (difficulty === 'hard') {
    // Sprinkle in random 90°/180°/270° rotations on two faces so the learner
    // has to track orientation, not just identity.
    const rotations = [90, 180, 270]
    const idxs = shuffle([0, 1, 2, 3, 4, 5]).slice(0, 2)
    for (const idx of idxs) {
      patterns[idx] = {
        ...patterns[idx],
        rotation: rotations[randomInt(rotations.length)],
      }
    }
  }
  return patterns
}

// Build a face map: cubeDirection -> pattern
function buildFaceMap(net, facePatterns) {
  const map = {}
  for (let i = 0; i < 6; i++) {
    map[net.cubeFaceMapping[i]] = { ...facePatterns[i] }
  }
  return map
}

function faceMapKey(faceMap) {
  return JSON.stringify(
    Object.entries(faceMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => [k, v.type, v.bg, v.fg, v.rotation])
  )
}

// Distractor strategy choice depends on difficulty:
//   easy   → only swap-two-faces and replace-one (big obvious changes)
//   medium → all four (current behaviour)
//   hard   → bias toward rotate-one and opposite-pair-swap (subtle)
function pickStrategy(difficulty) {
  if (difficulty === 'easy') return [0, 2][randomInt(2)]
  if (difficulty === 'hard') {
    // 70% subtle, 30% rest
    const r = Math.random()
    if (r < 0.4) return 1   // rotate one
    if (r < 0.7) return 3   // swap opposite pair
    return [0, 2][randomInt(2)]
  }
  return randomInt(4)
}

function generateWrongAnswer(correctFaceMap, allPatterns, difficulty) {
  const directions = Object.keys(correctFaceMap)
  const wrongMap = {}
  directions.forEach(d => { wrongMap[d] = { ...correctFaceMap[d] } })

  const strategy = pickStrategy(difficulty)
  if (strategy === 0) {
    // Swap two face patterns
    const [i, j] = [randomInt(6), randomInt(6)]
    if (i !== j) {
      const di = directions[i], dj = directions[j]
      ;[wrongMap[di], wrongMap[dj]] = [{ ...wrongMap[dj] }, { ...wrongMap[di] }]
    }
  } else if (strategy === 1) {
    // Rotate one face pattern
    const d = directions[randomInt(6)]
    wrongMap[d] = { ...wrongMap[d], rotation: (wrongMap[d].rotation + 90) % 360 }
  } else if (strategy === 2) {
    // Replace one face with a different pattern
    const d = directions[randomInt(6)]
    const used = new Set(directions.map(k => wrongMap[k].type))
    const avail = allPatterns.filter(p => !used.has(p.type))
    if (avail.length > 0) {
      const p = avail[randomInt(avail.length)]
      wrongMap[d] = { ...p }
    } else {
      wrongMap[d] = { ...wrongMap[d], rotation: 180 }
    }
  } else {
    // Swap opposite face pairs
    const oppositePairs = [['+Y', '-Y'], ['+X', '-X'], ['+Z', '-Z']]
    const pair = oppositePairs[randomInt(3)]
    if (wrongMap[pair[0]] && wrongMap[pair[1]]) {
      ;[wrongMap[pair[0]], wrongMap[pair[1]]] = [{ ...wrongMap[pair[1]] }, { ...wrongMap[pair[0]] }]
    }
  }
  return wrongMap
}

export function generatePart1Question(opts = {}) {
  const difficulty = opts.difficulty || 'medium'
  const patternMode = opts.patternMode || 'color'
  const set = PATTERN_SETS[patternMode] || PATTERN_SETS.color

  const pool = netsForDifficulty(difficulty)
  const net = pool[randomInt(pool.length)]
  const facePatterns = pickPatterns(6, patternMode, difficulty)
  const correctFaceMap = buildFaceMap(net, facePatterns)
  const correctKey = faceMapKey(correctFaceMap)

  const wrongAnswers = []
  const seenKeys = new Set([correctKey])
  const allPatternDefs = set.types.map((type, i) => {
    const pair = set.colorPairs[i % set.colorPairs.length]
    return { type, bg: pair[0], fg: pair[1], rotation: 0 }
  })

  let attempts = 0
  while (wrongAnswers.length < 4 && attempts < 100) {
    attempts++
    const wrong = generateWrongAnswer(correctFaceMap, allPatternDefs, difficulty)
    const key = faceMapKey(wrong)
    if (!seenKeys.has(key)) {
      seenKeys.add(key)
      wrongAnswers.push(wrong)
    }
  }

  // Shuffle answers and track correct index
  const answers = [correctFaceMap, ...wrongAnswers]
  const shuffled = shuffle(answers.map((a, i) => ({ faceMap: a, origIdx: i })))
  const correctIndex = shuffled.findIndex(a => a.origIdx === 0)

  return {
    netId: net.id,
    net,
    facePatterns, // for NetDisplay
    answers: shuffled.map(a => a.faceMap),
    correctIndex,
  }
}
