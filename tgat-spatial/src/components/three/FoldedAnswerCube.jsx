import FoldingCube from './FoldingCube'

// Renders an answer cube by reusing the FoldingCube renderer at progress=1.
// This guarantees the answer-cube view matches what the auto-fold animation
// produces, instead of relying on BoxGeometry's UV mapping which has a
// different texture orientation per face than the geometric fold result.
//
// Input is the same faceMap-by-direction shape that StaticCube used
// ({ '+X': pattern, '-X': pattern, … }), so wrong-answer mutations done by
// the generator at the direction level continue to work unchanged.
//
//   net          — the question's net (carries cubeFaceMapping + foldTree)
//   faceMap      — { direction: pattern } for all six cube faces
//   hintDirection — optional cube direction to highlight (used by the hint
//                   button). Internally translated to a net-face index.
export default function FoldedAnswerCube({ net, faceMap, hintDirection = null }) {
  if (!net || !faceMap) return null

  // Inverse mapping: each net face i lands at direction cubeFaceMapping[i].
  // To render the cube with a given direction→pattern faceMap, walk that
  // mapping in reverse: facePatterns[i] = whatever pattern is destined for
  // direction cubeFaceMapping[i].
  const facePatterns = net.cubeFaceMapping.map(dir =>
    faceMap[dir] || { type: 'solid', bg: '#dddddd', fg: '#dddddd', rotation: 0 },
  )

  const hintFaceIdx =
    hintDirection != null
      ? net.cubeFaceMapping.findIndex(d => d === hintDirection)
      : null

  return (
    <FoldingCube
      net={net}
      facePatterns={facePatterns}
      progress={1}
      hintFaceIdx={hintFaceIdx === -1 ? null : hintFaceIdx}
    />
  )
}
