import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import { paint } from './paint'
import { faceted, smooth } from './sculpt'
import { sky } from './world'

const DARK = new THREE.Color(0.5, 0.52, 0.7), BRIGHT = new THREE.Color(2.5, 2, 1.35), PLAIN = new THREE.Color(1, 1, 1)

/**
 * Materials for something whose lamps can burn at night: chunky and smooth. `lit` is null while there is no show, and
 * by day nothing can be seen of it. Light sources for every island would be too much for a phone.
 */
export function useLamps(lit: boolean | null) {
  const showing = lit !== null
  const own = useMemo(() => (showing ? [faceted.clone(), smooth.clone()] : null), [showing])
  useEffect(() => () => own?.forEach((m) => m.dispose()), [own])
  const level = useRef(lit ? 1 : 0)
  useFrame((_, delta) => {
    level.current += ((lit ? 1 : 0) - level.current) * (still ? 1 : 1 - Math.exp(-5 * Math.min(delta, 0.05)))
    own?.forEach((m) => m.color.lerpColors(DARK, BRIGHT, level.current).lerp(PLAIN, 1 - sky.night))
  })
  return { level, chunky: own?.[0] ?? faceted, round: own?.[1] ?? smooth }
}

const glow = paint(128, 128, (g) => {
  const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [at, strong] of [[0, 1], [0.35, 0.75], [0.65, 0.28], [1, 0]]) fade.addColorStop(at, `rgba(255,190,84,${strong})`)
  g.fillStyle = fade
  g.fillRect(0, 0, 128, 128)
})
const ray = paint(4, 128, (g) => {
  const fade = g.createLinearGradient(0, 0, 0, 128)
  fade.addColorStop(0, 'rgba(255,226,140,0)')
  fade.addColorStop(1, 'rgba(255,214,110,.9)')
  g.fillStyle = fade
  g.fillRect(0, 0, 4, 128)
})
const tube = new THREE.CylinderGeometry(1, 0.8, 1, 28, 1, true).translate(0, 0.5, 0)

/** Light on the water around a lit island, and a beam that shoots up at the moment it lights. */
export function Halo({ level, radius }: { level: { current: number }; radius: number }) {
  const disc = useRef<THREE.Mesh>(null)
  const beam = useRef<THREE.Mesh>(null)
  const age = useRef(level.current > 0.5 ? 9 : -1)
  useFrame(({ clock }, delta) => {
    const l = level.current
    if (l < 0.05) age.current = -1
    else age.current = age.current < 0 ? 0 : age.current + Math.min(delta, 0.05)
    if (disc.current) {
      disc.current.visible = l * sky.night > 0.02
      ;(disc.current.material as THREE.MeshBasicMaterial).opacity = l * sky.night * (0.62 + (still ? 0 : Math.sin(clock.elapsedTime * 2 + radius * 9) * 0.06))
    }
    if (beam.current) {
      const a = age.current
      beam.current.visible = !still && a >= 0 && a < 1.5
      beam.current.scale.set(radius * (0.75 - a * 0.2), 9 * Math.min(1, a * 5), radius * (0.75 - a * 0.2))
      ;(beam.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - a / 1.5) * 0.8
    }
  })
  return (
    <>
      <mesh ref={disc} rotation-x={-Math.PI / 2} position-y={-1.08} raycast={() => null}><planeGeometry args={[radius * 5.4, radius * 5.4]} /><meshBasicMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} fog={false} /></mesh>
      <mesh ref={beam} geometry={tube} raycast={() => null} visible={false}><meshBasicMaterial map={ray} transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} /></mesh>
    </>
  )
}
