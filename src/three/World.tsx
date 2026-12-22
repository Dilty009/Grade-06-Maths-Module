import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, type ReactNode } from 'react'
import * as THREE from 'three'

function Palm({ x, z, size }: { x: number; z: number; size: number }) {
  return (
    <group position={[x, -0.25, z]} scale={size}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[i * i * 0.05, 0.35 + i * 0.68, 0]} rotation-z={-0.07 * i} castShadow>
          <cylinderGeometry args={[0.13 - i * 0.015, 0.17 - i * 0.015, 0.74, 7]} />
          <meshStandardMaterial color="#a87846" flatShading />
        </mesh>
      ))}
      <group position={[0.5, 2.8, 0]}>
        {Array.from({ length: 7 }, (_, i) => (
          <group key={i} rotation-y={(i / 7) * Math.PI * 2}>
            <mesh position={[0.72, -0.12, 0]} rotation-z={-0.42} scale={[0.85, 0.05, 0.22]} castShadow>
              <sphereGeometry args={[1, 7, 5]} />
              <meshStandardMaterial color={i % 2 ? '#3f9a4d' : '#57b35c'} flatShading />
            </mesh>
          </group>
        ))}
        {[0, 2.1, 4.2].map((a) => (
          <mesh key={a} position={[Math.cos(a) * 0.19, -0.2, Math.sin(a) * 0.19]}>
            <sphereGeometry args={[0.15, 8, 6]} />
            <meshStandardMaterial color="#e39a2d" />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Island() {
  return (
    <>
      <mesh position={[0, -0.62, -0.2]} receiveShadow>
        <cylinderGeometry args={[7.6, 7.9, 0.7, 40]} />
        <meshStandardMaterial color="#8ccf72" flatShading />
      </mesh>
      <mesh position={[0, -1.1, -0.2]}>
        <cylinderGeometry args={[7.9, 8.5, 0.4, 40]} />
        <meshStandardMaterial color="#f3dda2" flatShading />
      </mesh>
      <mesh position={[0, -1.32, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[60, 32]} />
        <meshStandardMaterial color="#4fc0cc" roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.13, 0.75]} receiveShadow>
        <boxGeometry args={[7.7, 0.26, 7.5]} />
        <meshStandardMaterial color="#e0b277" roughness={0.85} />
      </mesh>
      {[-2, -1, 0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.003, 0.75 + i * 1.5]} receiveShadow>
          <boxGeometry args={[7.62, 0.01, 1.44]} />
          <meshStandardMaterial color={i % 2 ? '#edc48b' : '#e8bc80'} roughness={0.85} />
        </mesh>
      ))}
      <Palm x={-4.9} z={-3.1} size={1} />
      <Palm x={4.6} z={-3.9} size={1.2} />
    </>
  )
}

/** Fits the whole table in the canvas, tall phone or wide screen. */
function FitCamera() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const direction = new THREE.Vector3(0, 1.18, 1).normalize()
    const focus = new THREE.Vector3(0, 0.1, 0.65)
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const forHeight = 4.3 / half
    const forWidth = 3.95 / (half * (size.width / size.height)) + 2.3
    camera.position.copy(focus).addScaledVector(direction, Math.max(forHeight, forWidth))
    camera.lookAt(focus)
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, size, invalidate])
  return null
}

/** The island and table that every table-top practical is played on. Draws only when something moves. */
export function World({ children }: { children: ReactNode }) {
  return (
    <Canvas flat shadows="percentage" frameloop="demand" dpr={[1, 2]} camera={{ fov: 38 }} style={{ touchAction: 'none' }} aria-hidden="true">
      <FitCamera />
      <color attach="background" args={['#bfe6ee']} />
      <fog attach="fog" args={['#bfe6ee', 24, 58]} />
      <hemisphereLight args={['#ffffff', '#c9d8b0', 1.75]} />
      <directionalLight
        position={[-5, 9, 4]} intensity={1.7} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006}
        shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7}
      />
      <Island />
      {children}
    </Canvas>
  )
}
