import { useRef, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { getCachedCanvas } from '../../data/facePatterns'
import { buildFoldTree } from '../../utils/foldTree'
import { getNetEdgeSegments } from '../../utils/netEdges'

// Angular speed for the per-face fold animation. 4 rad/s ≈ 0.4 s to swing 90°.
const FOLD_SPEED = 4

const HOVER_COLOR = '#ffaa00'
const ROOT_COLOR = '#3a86ff'

const faceEdgesGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(1.0, 1.0))

// 📌 pin emoji baked into a canvas texture, used as a decal on the base face.
// Singleton — created once at module load.
const PIN_TEXTURE = (() => {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  ctx.font = '96px serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('📌', 64, 70)
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
})()

// Click-aware face. Accepts hover handlers + a hovered flag so the parent can
// drive other visuals (e.g. a HingeLine) from the same state.
//   showPin: when true, paints a 📌 decal in the centre of the face (used to
//            mark the base face). The decal is a child of the face group so it
//            inherits the face's rotation — it looks stuck to the surface.
function FaceMesh({
  pattern,
  onClick,
  hovered,
  highlighted,
  showPin,
  noBorder,
  onPointerOver,
  onPointerOut,
}) {
  const texture = useMemo(() => {
    const canvas = getCachedCanvas(pattern.type, pattern.bg, pattern.fg, pattern.rotation || 0)
    const tex = new THREE.CanvasTexture(canvas)
    tex.needsUpdate = true
    return tex
  }, [pattern.type, pattern.bg, pattern.fg, pattern.rotation])

  const handleClick = onClick
    ? (e) => {
        e.stopPropagation()
        onClick()
      }
    : undefined
  const handlePointerOver = (e) => {
    e.stopPropagation()
    if (onClick) document.body.style.cursor = 'pointer'
    onPointerOver && onPointerOver()
  }
  const handlePointerOut = () => {
    if (onClick) document.body.style.cursor = ''
    onPointerOut && onPointerOut()
  }

  // Pick emissive based on state: hover beats root highlight.
  let emissive = '#000000'
  let emissiveIntensity = 0
  if (hovered) {
    emissive = HOVER_COLOR
    emissiveIntensity = 0.55
  } else if (highlighted) {
    emissive = ROOT_COLOR
    emissiveIntensity = 0.35
  }

  const borderColor = hovered
    ? HOVER_COLOR
    : highlighted
      ? ROOT_COLOR
      : '#000000'

  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <mesh
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <planeGeometry args={[1.0, 1.0]} />
        <meshStandardMaterial
          map={texture}
          side={THREE.DoubleSide}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      {!noBorder && (
        <lineSegments geometry={faceEdgesGeo} position={[0, 0, 0.002]}>
          <lineBasicMaterial color={borderColor} />
        </lineSegments>
      )}
      {showPin && (
        <mesh position={[0, 0, 0.003]} raycast={() => null}>
          <planeGeometry args={[0.4, 0.4]} />
          <meshBasicMaterial map={PIN_TEXTURE} transparent />
        </mesh>
      )}
    </group>
  )
}

// Step-1 wrapper: each face owns its own hover flag for the highlight tint.
// No hinge / subtree concept here — faces are independent until a root is
// chosen and a fold tree exists. Borders are off because the net edges are
// drawn separately (solid externals + dashed internals).
function SelectableFace({ pattern, onClick }) {
  const [hovered, setHovered] = useState(false)
  return (
    <FaceMesh
      pattern={pattern}
      hovered={hovered}
      noBorder
      onClick={onClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    />
  )
}

// Bright cylinder along the shared edge between a face and its parent. Lives
// in the parent's local frame at the pivot — does NOT rotate with the face,
// so it stays anchored to the hinge even after folding.
function HingeLine({ foldAxis }) {
  const quaternion = useMemo(() => {
    const q = new THREE.Quaternion()
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), foldAxis.clone().normalize())
    return q
  }, [foldAxis])

  // raycast={() => null} makes the cylinder invisible to clicks so it never
  // steals a click meant for the face beside it.
  return (
    <mesh quaternion={quaternion} raycast={() => null}>
      <cylinderGeometry args={[0.035, 0.035, 1.02, 12]} />
      <meshBasicMaterial color={HOVER_COLOR} />
    </mesh>
  )
}

// For each non-root face F, returns a Set containing F plus every descendant
// of F in the fold tree. Used so hovering F can highlight every face that
// will swing along when F is clicked.
function computeSubtrees(foldNodes) {
  const subtrees = {}
  for (const node of foldNodes) {
    if (!node) continue
    subtrees[node.faceIdx] = new Set([node.faceIdx])
  }
  // Propagate descendants up: keep adding child sets into parent sets until
  // nothing changes. O(n^2) at worst on 6 nodes — fine.
  let changed = true
  while (changed) {
    changed = false
    for (const node of foldNodes) {
      if (!node) continue
      const parentSet = subtrees[node.parentIdx]
      if (!parentSet) continue  // parent is the root — no entry
      const childSet = subtrees[node.faceIdx]
      const before = parentSet.size
      for (const f of childSet) parentSet.add(f)
      if (parentSet.size > before) changed = true
    }
  }
  return subtrees
}

// Recursive pivot group. Each face animates independently toward its own
// target angle (0 or node.targetAngle) at a fixed angular speed.
// Hover state is owned by ManualFoldingCube and passed down; this group only
// reads `hoveredFaceIdx` to decide if it (or one of its ancestors) is hovered.
function ManualPivotGroup({
  node,
  facePatterns,
  foldNodes,
  faceFolded,
  onFaceClick,
  hoveredFaceIdx,
  setHoveredFaceIdx,
  subtrees,
}) {
  const rotRef = useRef()
  const currentRef = useRef(0)
  const target = faceFolded[node.faceIdx] ? node.targetAngle : 0

  // This face glows if hoveredFaceIdx is itself or any ancestor — i.e. if
  // clicking the hovered face would carry this face along in the swing.
  const hovered =
    hoveredFaceIdx != null && (subtrees[hoveredFaceIdx]?.has(node.faceIdx) ?? false)
  // Hinge cylinder only at the actual pivot of motion.
  const isHingeOrigin = hoveredFaceIdx === node.faceIdx

  useFrame((_, delta) => {
    if (!rotRef.current) return
    const diff = target - currentRef.current
    if (Math.abs(diff) < 0.001) {
      currentRef.current = target
    } else {
      const step = Math.sign(diff) * Math.min(Math.abs(diff), FOLD_SPEED * delta)
      currentRef.current += step
    }
    rotRef.current.setRotationFromAxisAngle(node.foldAxis, currentRef.current)
  })

  return (
    <group position={node.pivotOffsetFromParent.toArray()}>
      {/* Hinge sits at the pivot in the parent's frame, outside the rotation
          group, so it stays on the edge after the face folds. */}
      {isHingeOrigin && <HingeLine foldAxis={node.foldAxis} />}
      <group ref={rotRef}>
        <group position={node.meshOffsetFromPivot.toArray()}>
          <FaceMesh
            pattern={facePatterns[node.faceIdx]}
            hovered={hovered}
            onClick={() => onFaceClick(node.faceIdx)}
            onPointerOver={() => setHoveredFaceIdx(node.faceIdx)}
            onPointerOut={() => setHoveredFaceIdx(null)}
          />
          {buildManualFoldGroupTree(
            node.faceIdx,
            foldNodes,
            facePatterns,
            faceFolded,
            onFaceClick,
            hoveredFaceIdx,
            setHoveredFaceIdx,
            subtrees,
          )}
        </group>
      </group>
    </group>
  )
}

function buildManualFoldGroupTree(
  parentIdx,
  foldNodes,
  facePatterns,
  faceFolded,
  onFaceClick,
  hoveredFaceIdx,
  setHoveredFaceIdx,
  subtrees,
) {
  const children = foldNodes.filter(n => n !== null && n.parentIdx === parentIdx)
  return children.map(node => (
    <ManualPivotGroup
      key={node.faceIdx}
      node={node}
      facePatterns={facePatterns}
      foldNodes={foldNodes}
      faceFolded={faceFolded}
      onFaceClick={onFaceClick}
      hoveredFaceIdx={hoveredFaceIdx}
      setHoveredFaceIdx={setHoveredFaceIdx}
      subtrees={subtrees}
    />
  ))
}

// Interactive fold cube.
//   rootFaceIdx: 0..5 once chosen, null while the user is still picking the base.
//   faceFolded:  { [faceIdx]: boolean } — true means folded 90°, falsy means flat.
//   onFaceClick: (faceIdx) => void — fired when any face is clicked.
export default function ManualFoldingCube({
  net,
  facePatterns,
  rootFaceIdx,
  faceFolded,
  onFaceClick,
}) {
  // Hover state is lifted to this component so every PivotGroup can compare
  // against a single source of truth and highlight as a subtree.
  const [hoveredFaceIdx, setHoveredFaceIdx] = useState(null)

  // Fold tree + subtree sets are derived from rootFaceIdx; useMemo prevents
  // recomputing every render.
  const foldNodes = useMemo(
    () => (net && rootFaceIdx != null ? buildFoldTree(net, rootFaceIdx) : null),
    [net, rootFaceIdx],
  )
  const subtrees = useMemo(
    () => (foldNodes ? computeSubtrees(foldNodes) : {}),
    [foldNodes],
  )

  if (!net || !facePatterns) return null

  // Step 1: no root chosen yet — lay all six faces flat in their net positions
  // and make every one clickable + hoverable. Render solid/dashed net edges
  // so the layout matches the TGAT-paper convention.
  if (rootFaceIdx == null) {
    const minCol = Math.min(...net.cells.map(c => c.col))
    const maxCol = Math.max(...net.cells.map(c => c.col))
    const minRow = Math.min(...net.cells.map(c => c.row))
    const maxRow = Math.max(...net.cells.map(c => c.row))
    const centerX = (minCol + maxCol) / 2
    const centerZ = (minRow + maxRow) / 2
    const edges = getNetEdgeSegments(net.cells, centerX, centerZ)

    return (
      <group>
        {net.cells.map((cell, i) => (
          <group key={i} position={[cell.col - centerX, 0, cell.row - centerZ]}>
            <SelectableFace
              pattern={facePatterns[i]}
              onClick={() => onFaceClick(i)}
            />
          </group>
        ))}
        {edges.map((seg, i) => (
          <Line
            key={i}
            points={[
              [seg.points[0][0], 0.005, seg.points[0][1]],
              [seg.points[1][0], 0.005, seg.points[1][1]],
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

  // Step 2: root chosen — build the fold hierarchy from that root and let
  // each child face be toggled independently. The root face wears a 📌
  // decal so the learner can always see which face is fixed.
  const rootOffset = [0, -0.5, 0]

  return (
    <group>
      <group position={rootOffset}>
        <FaceMesh
          pattern={facePatterns[rootFaceIdx]}
          highlighted
          showPin
        />
        {buildManualFoldGroupTree(
          rootFaceIdx,
          foldNodes,
          facePatterns,
          faceFolded,
          onFaceClick,
          hoveredFaceIdx,
          setHoveredFaceIdx,
          subtrees,
        )}
      </group>
    </group>
  )
}
