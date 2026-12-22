import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { spring } from './motion'
import { paint, write } from './paint'
import { sparkle } from './Sparkles'

const tile = new RoundedBoxGeometry(1, 0.26, 1, 3, 0.08)
const face = new THREE.PlaneGeometry(0.86, 0.86)
type Point = [number, number, number]

/** A digit that drops in, and then slides wherever it is sent. */
export default function DigitTile({ digit, colour, from, at, size = 1 }: { digit: number; colour: string; from: Point; at: Point; size?: number }) {
  const group = useRef<THREE.Group>(null)
  const texture = useMemo(() => paint(160, 160, (g) => {
    g.fillStyle = colour
    g.fillRect(0, 0, 160, 160)
    g.fillStyle = '#fff'
    write(g, String(digit), 80, 80, 152)
  }), [digit, colour])
  useEffect(() => () => texture.dispose(), [texture])
  // Only where it starts matters, not where `from` moves later.
  const motion = useRef<{ at: THREE.Vector3; speed: THREE.Vector3; target: THREE.Vector3; landed: boolean }>(null)
  motion.current ??= { at: new THREE.Vector3(...from), speed: new THREE.Vector3(), target: new THREE.Vector3(), landed: false }
  useFrame((_, delta) => {
    const m = motion.current!
    spring(m.at, m.speed, m.target.set(...at), delta, 170, 14)
    if (at[1] > 0 && m.at.y < at[1] - 0.02) {
      m.at.y = at[1] - 0.02
      m.speed.y = Math.abs(m.speed.y) * 0.4
      if (!m.landed) sparkle(m.at, colour)
      m.landed = true
    }
    group.current?.position.copy(m.at)
    if (group.current) group.current.visible = m.at.y > -2
  })
  return (
    <group ref={group} position={from} scale={size}>
      <mesh geometry={tile} castShadow><meshLambertMaterial color={colour} /></mesh>
      <mesh geometry={face} rotation-x={-Math.PI / 2} position-y={0.135}><meshLambertMaterial map={texture} /></mesh>
    </group>
  )
}
