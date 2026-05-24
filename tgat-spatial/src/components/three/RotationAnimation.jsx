import { useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import BlockStructure from './BlockStructure'
import { easeInOutCubic } from '../../utils/foldTree'

// Renders a block structure with rotation controlled by scrubValue (0-100)
// Uses a ref to avoid stale closure inside useFrame
export default function RotationAnimation({ voxels, fromQ, toQ, scrubValue = 0 }) {
  const groupRef = useRef()
  const scrubRef = useRef(scrubValue)

  useEffect(() => {
    scrubRef.current = scrubValue
  }, [scrubValue])

  useFrame(() => {
    if (!groupRef.current || !fromQ || !toQ) return
    const t = easeInOutCubic(Math.max(0, Math.min(1, scrubRef.current / 100)))
    const q = new THREE.Quaternion()
    q.slerpQuaternions(fromQ, toQ, t)
    groupRef.current.setRotationFromQuaternion(q)
  })

  return (
    <group ref={groupRef}>
      <BlockStructure voxels={voxels} />
    </group>
  )
}
