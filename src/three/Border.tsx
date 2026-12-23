import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import { border } from './footpath'
import type { Place } from './places'
import { box, sculpt, type Part } from './sculpt'
import { useWorld } from './world'

const COLOURS = ['#fff07a', '#ffc46b', '#ffb8e4']

/** The dashed border of a country on the water. It is pale while the country is locked, and bright where the child is. */
export default function Border({ index, places }: { index: number; places: Place[] }) {
  // Longer and thicker dashes for the map of the world, which is seen from far away.
  const far = useWorld((s) => s.shot === 'world')
  const line = useMemo(() => sculpt(border(places.filter((p) => p.country === index), 1.25, ...(far ? [1.05, 0.75] as const : [0.62, 0.42] as const)).map(({ at, turn, long }): Part => ({ shape: box, colour: COLOURS[index], at: [at.x, 0, at.z], turn: [0, turn, 0], size: [long, 0.05, far ? 0.36 : 0.17] }))), [places, index, far])
  useEffect(() => () => line.dispose(), [line])
  const mesh = useRef<THREE.Mesh>(null)
  const open = useWorld((s) => s.open[index])
  // Not under the turtle and the stage, where the camera is close to the water.
  const seen = useWorld((s) => s.shot === 'world' || s.shot === 'map')
  useFrame(({ clock }) => {
    if (!mesh.current) return
    mesh.current.position.y = -1.06 + (still ? 0 : Math.sin(clock.elapsedTime * 1.3 + index) * 0.02)
    const paint = mesh.current.material as THREE.MeshBasicMaterial
    paint.opacity += ((open ? 0.95 : 0.5) - paint.opacity) * 0.06
  })
  return <mesh ref={mesh} geometry={line} visible={seen} raycast={() => null}><meshBasicMaterial vertexColors transparent opacity={open ? 0.95 : 0.5} depthWrite={false} /></mesh>
}
