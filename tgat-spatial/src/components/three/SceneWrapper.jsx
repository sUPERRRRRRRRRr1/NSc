import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'

export default function SceneWrapper({
  children,
  cameraPosition = [3, 3, 3],
  enableOrbit = true,
  style,
  className,
}) {
  return (
    <Canvas
      camera={{ position: cameraPosition, fov: 50 }}
      style={style}
      className={className}
      gl={{ antialias: true }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 8, 5]} intensity={0.8} />
      <directionalLight position={[-3, -2, -3]} intensity={0.2} />
      {enableOrbit && <OrbitControls makeDefault enablePan={false} />}
      {children}
    </Canvas>
  )
}
