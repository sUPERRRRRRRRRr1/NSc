import * as THREE from 'three'

const boxGeo = new THREE.BoxGeometry(0.95, 0.95, 0.95)
const edgesGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.95, 0.95, 0.95))

// Renders a cluster of voxels
// voxels: [{x, y, z, color}]
// quaternion: optional THREE.Quaternion for the group rotation
export default function BlockStructure({ voxels, quaternion, highlight = false }) {
  if (!voxels || !voxels.length) return null

  // Center the structure
  const minX = Math.min(...voxels.map(v => v.x))
  const maxX = Math.max(...voxels.map(v => v.x))
  const minY = Math.min(...voxels.map(v => v.y))
  const maxY = Math.max(...voxels.map(v => v.y))
  const minZ = Math.min(...voxels.map(v => v.z))
  const maxZ = Math.max(...voxels.map(v => v.z))
  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2
  const cz = (minZ + maxZ) / 2

  return (
    <group quaternion={quaternion}>
      {voxels.map((v) => (
        <group key={`${v.x},${v.y},${v.z}`} position={[v.x - cx, v.y - cy, v.z - cz]}>
          <mesh geometry={boxGeo}>
            <meshStandardMaterial
              color={v.color || '#3a86ff'}
              roughness={0.4}
              metalness={0.1}
            />
          </mesh>
          <lineSegments geometry={edgesGeo}>
            <lineBasicMaterial color={highlight ? '#ffff00' : '#1a1a1a'} linewidth={1} />
          </lineSegments>
        </group>
      ))}
    </group>
  )
}
