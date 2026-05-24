import { useMemo } from 'react'
import * as THREE from 'three'
import { getCachedCanvas } from '../../data/facePatterns'

export default function FacePatternMaterial({
  type,
  bg,
  fg,
  rotation = 0,
  emissive = '#000000',
  emissiveIntensity = 0,
}) {
  const texture = useMemo(() => {
    const canvas = getCachedCanvas(type, bg, fg, rotation)
    const tex = new THREE.CanvasTexture(canvas)
    tex.needsUpdate = true
    return tex
  }, [type, bg, fg, rotation])

  return (
    <meshStandardMaterial
      map={texture}
      emissive={emissive}
      emissiveIntensity={emissiveIntensity}
    />
  )
}
