import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../../lib/motion'
import { bead } from '../../three/sculpt'
import Board, { type BoardProps } from './Board'

const COUNT = 46
const night = new THREE.MeshLambertMaterial({ color: '#17386b' })
const snow = new THREE.MeshBasicMaterial({ color: '#ffffff' })
const spot = new THREE.Object3D()

/** The snowflake lies on dark blue card while snow falls around it. */
export default function FlakeScene(props: BoardProps) {
  const flakes = useRef<THREE.InstancedMesh>(null)
  const seeds = useMemo(() => Array.from({ length: COUNT }, (_, i) => ({ x: ((i * 37) % 80) / 10 - 4, z: ((i * 53) % 90) / 10 - 3.5, speed: 0.5 + ((i * 7) % 10) / 14, size: 0.025 + ((i * 3) % 5) / 160 })), [])
  useFrame(({ clock }) => {
    const mesh = flakes.current
    if (!mesh) return
    const time = still ? 0 : clock.elapsedTime
    seeds.forEach(({ x, z, speed, size }, i) => {
      spot.position.set(x + Math.sin(time * speed + i) * 0.3, 5 - ((time * speed + i * 0.31) % 5), z)
      spot.scale.setScalar(size)
      spot.updateMatrix()
      mesh.setMatrixAt(i, spot.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  })
  if (props.closed) return null
  return (
    <>
      <mesh geometry={disc} material={night} position={[0, 0.05, 1]} receiveShadow raycast={() => null} />
      <instancedMesh ref={flakes} args={[bead, snow, COUNT]} frustumCulled={false} raycast={() => null} />
      <Board {...props} />
    </>
  )
}
const disc = new THREE.CylinderGeometry(3.65, 3.65, 0.1, 64)
