import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { still } from '../lib/motion'
import { paint, write } from '../three/paint'
import { sparkle } from '../three/Sparkles'

const block = new RoundedBoxGeometry(1, 0.34, 1, 3, 0.1)
const face = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
export type Spot = [number, number]

/** A stone with digits on it. It is born at `from` and flies to `at`, and again whenever `at` changes. */
export default function Block({ text, at, from = at, width, height = width, colour, ink = '#fff', wait = 0, up = false, onClick }: { text: string; at: Spot; from?: Spot; width: number; height?: number; colour: string; ink?: string; /** Seconds before it sets off. */ wait?: number; up?: boolean; onClick?(): void }) {
  const group = useRef<THREE.Group>(null)
  const fly = useRef({ from, to: from, time: 1, wait })
  const texture = useMemo(() => {
    const w = 160, h = Math.round((160 * height) / width)
    return paint(w, h, (g) => { g.fillStyle = colour; g.fillRect(0, 0, w, h); g.fillStyle = ink; write(g, text, w / 2, h / 2, Math.min(h * 0.92, (w / text.length) * 1.7)) })
  }, [text, colour, ink, width, height])
  useEffect(() => () => texture.dispose(), [texture])
  const thick = Math.min(width, height)
  useFrame((_, delta) => {
    const g = group.current, f = fly.current
    if (!g) return
    const step = Math.min(delta, 0.05)
    if (f.to[0] !== at[0] || f.to[1] !== at[1]) Object.assign(f, { from: [g.position.x, g.position.z], to: at, time: 0 })
    if (f.wait > 0 && !still) f.wait -= step
    else {
      const before = f.time
      f.time = still ? 1 : Math.min(1, f.time + step / 0.5)
      if (before < 1 && f.time === 1 && !still) sparkle(g.position, colour, 8, 1.6)
    }
    const t = THREE.MathUtils.smoothstep(f.time, 0, 1)
    const low = thick * 0.17 + 0.02 + (up ? 0.28 : 0)
    const y = g.userData.y = g.userData.y === undefined || still ? low : THREE.MathUtils.lerp(g.userData.y, low, 1 - Math.exp(-14 * step))
    g.position.set(THREE.MathUtils.lerp(f.from[0], f.to[0], t), y + Math.sin(t * Math.PI) * 0.8, THREE.MathUtils.lerp(f.from[1], f.to[1], t))
  })
  return (
    <group ref={group} position={[from[0], 0.1, from[1]]}>
      <mesh
        geometry={block} scale={[width, thick, height]} castShadow raycast={onClick ? undefined : () => null}
        onClick={onClick && ((e) => { e.stopPropagation(); onClick() })} onPointerOver={onClick && (() => { document.body.style.cursor = 'pointer' })} onPointerOut={onClick && (() => { document.body.style.cursor = '' })}
      ><meshLambertMaterial color={colour} /></mesh>
      <mesh geometry={face} scale={[width * 0.86, 1, height * 0.86]} position-y={thick * 0.176} raycast={() => null}><meshLambertMaterial map={texture} /></mesh>
    </group>
  )
}
