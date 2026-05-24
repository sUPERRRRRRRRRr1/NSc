import { useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import { getCachedCanvas } from '../../data/facePatterns'

// Face order in Three.js BoxGeometry: +X, -X, +Y, -Y, +Z, -Z
const FACE_ORDER = ['+X', '-X', '+Y', '-Y', '+Z', '-Z']
const HINT_COLOR = new THREE.Color('#ffcc00')

export default function StaticCube({ faceMap, hintDirection = null }) {
  const meshRef = useRef()

  const materials = useMemo(() => {
    if (!faceMap) {
      return Array(6).fill(null).map(() => new THREE.MeshStandardMaterial({ color: '#aaaaaa' }))
    }
    return FACE_ORDER.map(dir => {
      const pattern = faceMap[dir]
      const isHint = dir === hintDirection
      const matOpts = {}
      if (!pattern) {
        matOpts.color = '#dddddd'
      } else {
        const canvas = getCachedCanvas(pattern.type, pattern.bg, pattern.fg, pattern.rotation || 0)
        const tex = new THREE.CanvasTexture(canvas)
        tex.needsUpdate = true
        matOpts.map = tex
      }
      if (isHint) {
        matOpts.emissive = HINT_COLOR
        matOpts.emissiveIntensity = 0.55
      }
      return new THREE.MeshStandardMaterial(matOpts)
    })
  }, [faceMap, hintDirection])

  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.material = materials
    }
    return () => {
      // Dispose GPU textures and materials when faceMap changes or component unmounts
      materials.forEach(m => {
        m.map?.dispose()
        m.dispose()
      })
    }
  }, [materials])

  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[1, 1, 1]} />
    </mesh>
  )
}
