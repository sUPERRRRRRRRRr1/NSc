import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getCachedCanvas } from '../../data/facePatterns'
import { buildFoldTree, easeInOutCubic } from '../../utils/foldTree'

// Slower for clarity of explanation
const FACE_DURATION = 0.9   // seconds per face fold (was 0.35)
const FACE_OVERLAP = 0.25   // overlap between sequential folds

const faceEdgesGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(1.0, 1.0))

function FaceMesh({ pattern, highlighted }) {
  const texture = useMemo(() => {
    const canvas = getCachedCanvas(pattern.type, pattern.bg, pattern.fg, pattern.rotation || 0)
    const tex = new THREE.CanvasTexture(canvas)
    tex.needsUpdate = true
    return tex
  }, [pattern.type, pattern.bg, pattern.fg, pattern.rotation])

  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      {/* Full 1.0 size — no gap between faces */}
      <mesh>
        <planeGeometry args={[1.0, 1.0]} />
        <meshStandardMaterial
          map={texture}
          side={THREE.DoubleSide}
          emissive={highlighted ? '#ffcc00' : '#000000'}
          emissiveIntensity={highlighted ? 0.55 : 0}
        />
      </mesh>
      {/* Black border around each face */}
      <lineSegments geometry={faceEdgesGeo} position={[0, 0, 0.002]}>
        <lineBasicMaterial color={highlighted ? '#ffcc00' : '#000000'} />
      </lineSegments>
    </group>
  )
}

// Recursive pivot group component
function PivotGroup({ node, facePatterns, foldNodes, globalT, hintFaceIdx, children }) {
  const rotRef = useRef()
  const depth = node.depth

  useFrame(() => {
    if (!rotRef.current) return
    const delay = depth * (FACE_DURATION - FACE_OVERLAP)
    const localT = Math.max(0, Math.min(1, (globalT.current - delay) / FACE_DURATION))
    const angle = node.targetAngle * easeInOutCubic(localT)
    rotRef.current.setRotationFromAxisAngle(node.foldAxis, angle)
  })

  return (
    <group position={node.pivotOffsetFromParent.toArray()}>
      <group ref={rotRef}>
        <group position={node.meshOffsetFromPivot.toArray()}>
          <FaceMesh
            pattern={facePatterns[node.faceIdx]}
            highlighted={hintFaceIdx === node.faceIdx}
          />
          {children}
        </group>
      </group>
    </group>
  )
}

function buildFoldGroupTree(parentIdx, foldNodes, facePatterns, globalT, hintFaceIdx) {
  const children = foldNodes.filter(n => n !== null && n.parentIdx === parentIdx)
  return children.map(node => (
    <PivotGroup
      key={node.faceIdx}
      node={node}
      facePatterns={facePatterns}
      foldNodes={foldNodes}
      globalT={globalT}
      hintFaceIdx={hintFaceIdx}
    >
      {buildFoldGroupTree(node.faceIdx, foldNodes, facePatterns, globalT, hintFaceIdx)}
    </PivotGroup>
  ))
}

// Compute total duration for a net (used by parent for progress bar)
export function getFoldDuration(net) {
  if (!net) return 0
  const foldNodes = buildFoldTree(net)
  const nodes = foldNodes.filter(Boolean)
  const maxDepth = nodes.length > 0 ? Math.max(...nodes.map(n => n.depth)) : 0
  return maxDepth * (FACE_DURATION - FACE_OVERLAP) + FACE_DURATION
}

// Main: now FULLY CONTROLLED by `progress` prop (0–1).
// Parent owns the timeline & scrubber.
//   hintFaceIdx: optional net face index to highlight with a yellow emissive
//                tint (used by FoldedAnswerCube to draw the hint indicator).
export default function FoldingCube({ net, facePatterns, progress = 0, hintFaceIdx = null }) {
  const globalT = useRef(0)

  // Guard against null net before calling buildFoldTree
  const foldNodes = net ? buildFoldTree(net) : []
  const nonNullNodes = foldNodes.filter(Boolean)
  const maxDepth = nonNullNodes.length > 0 ? Math.max(...nonNullNodes.map(n => n.depth)) : 0
  const totalDuration = maxDepth * (FACE_DURATION - FACE_OVERLAP) + FACE_DURATION

  // Convert progress (0–1) to internal time. Updated every render; PivotGroup's
  // useFrame reads the latest value on the next frame.
  globalT.current = Math.max(0, Math.min(1, progress)) * totalDuration

  if (!net || !facePatterns) return null

  // Keep the root face fixed at the folded-cube position throughout the
  // animation so the cube center stays at the origin while scrubbing — this
  // lets OrbitControls rotate around a stable point at any progress value.
  const rootOffset = [0, -0.5, 0]

  return (
    <group>
      <group position={rootOffset}>
        <FaceMesh
          pattern={facePatterns[0]}
          highlighted={hintFaceIdx === 0}
        />
        {buildFoldGroupTree(0, foldNodes, facePatterns, globalT, hintFaceIdx)}
      </group>
    </group>
  )
}
