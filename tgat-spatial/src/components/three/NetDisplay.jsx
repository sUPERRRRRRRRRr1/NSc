import { Line } from '@react-three/drei'
import FacePatternMaterial from './FacePatternMaterial'
import { getNetEdgeSegments } from '../../utils/netEdges'

const Y = 0.001  // tiny lift so lines aren't z-fighting with the face plane
const HINT_COLOR = '#ffcc00'

// Renders a flat cube net (6 faces) in the XZ plane. Internal seams (where
// two faces of the net touch) are drawn as dashed lines; the outer silhouette
// is solid — matches the convention in real TGAT papers.
//
// If `hintFaceIdx` is given, that face glows yellow + gets a yellow border
// so the learner can compare it against the highlighted face on each answer.
export default function NetDisplay({ cells, facePatterns, hintFaceIdx = null }) {
  if (!cells || !facePatterns) return null

  const minCol = Math.min(...cells.map(c => c.col))
  const maxCol = Math.max(...cells.map(c => c.col))
  const minRow = Math.min(...cells.map(c => c.row))
  const maxRow = Math.max(...cells.map(c => c.row))
  const centerX = (minCol + maxCol) / 2
  const centerZ = (minRow + maxRow) / 2

  const edges = getNetEdgeSegments(cells, centerX, centerZ)

  return (
    <group>
      {/* Face panels */}
      {cells.map((cell, i) => {
        const isHint = hintFaceIdx === i
        return (
          <group key={i} position={[cell.col - centerX, 0, cell.row - centerZ]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.0, 1.0]} />
              <FacePatternMaterial
                type={facePatterns[i].type}
                bg={facePatterns[i].bg}
                fg={facePatterns[i].fg}
                rotation={facePatterns[i].rotation}
                emissive={isHint ? HINT_COLOR : '#000000'}
                emissiveIntensity={isHint ? 0.5 : 0}
              />
            </mesh>
            {isHint && (
              // Bright yellow border around the hinted face only.
              <Line
                points={[
                  [-0.5, Y + 0.001, -0.5],
                  [0.5, Y + 0.001, -0.5],
                  [0.5, Y + 0.001, 0.5],
                  [-0.5, Y + 0.001, 0.5],
                  [-0.5, Y + 0.001, -0.5],
                ]}
                color={HINT_COLOR}
                lineWidth={3}
              />
            )}
          </group>
        )
      })}

      {/* Net edges: solid outer silhouette, dashed internal fold lines */}
      {edges.map((seg, i) => (
        <Line
          key={i}
          points={[
            [seg.points[0][0], Y, seg.points[0][1]],
            [seg.points[1][0], Y, seg.points[1][1]],
          ]}
          color="#000000"
          lineWidth={2}
          dashed={seg.kind === 'dashed'}
          dashSize={0.12}
          gapSize={0.06}
        />
      ))}
    </group>
  )
}
