import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { MARK, MARK_BOX } from '../brand/paths'
import { still } from '../lib/motion'
import { play } from '../lib/sound'
import { paint } from './paint'
import { ball, box, rod, sculpt, smooth, type Part } from './sculpt'
import { sparkle } from './Sparkles'

const TEAL = '#0d5c63', GOLD = '#ffc12e'
const [WIDTH, HEIGHT] = MARK_BOX

/** The mark of the class as a solid, one unit high, with its middle at zero. It is the same from the front and the back. */
const shape = (() => {
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg">${MARK.map((d) => `<path d="${d}"/>`).join('')}</svg>`)
  const solid = new THREE.ExtrudeGeometry(paths.flatMap((p) => SVGLoader.createShapes(p)), { depth: 60, bevelEnabled: false, curveSegments: 4 })
  return solid.translate(-WIDTH / 2, -HEIGHT / 2, -30).scale(1 / HEIGHT, 1 / HEIGHT, 1 / HEIGHT)
})()
/** The mark on both sides of something flat. A drawing has its y axis down, so it is turned over, not mirrored. */
export const marks = (colour: string, size: number, [x, y, z]: [number, number, number]): Part[] => [
  { shape, colour, at: [x, y, z], turn: [Math.PI, 0, 0], size }, { shape, colour, at: [x, y, -z], turn: [0, 0, Math.PI], size },
]

const disc = new THREE.CylinderGeometry(1, 1, 1, 56)
const coin = sculpt([
  { shape: disc, colour: TEAL, turn: [Math.PI / 2, 0, 0], size: [1.2, 0.16, 1.2] },
  { shape: new THREE.TorusGeometry(1.22, 0.12, 12, 64), colour: GOLD },
])
const relief = sculpt(marks('#ffffff', 1.72, [0, 0, 0.09]))
// It stays white in the shade as well.
const white = new THREE.MeshLambertMaterial({ emissive: '#ffffff', emissiveIntensity: 0.3 })

/** A great coin with the mark of the class. It flies in, spins and lands behind the children on the first screen. */
export default function Crest({ position: [x, y, z], scale }: { position: [number, number, number]; scale: number }) {
  const group = useRef<THREE.Mesh>(null)
  const time = useRef(0)
  useFrame((_, delta) => {
    const before = time.current
    const t = time.current = before + Math.min(delta, 0.05)
    const g = group.current
    if (!g) return
    const p = still ? 1 : Math.min(1, t / 1.5)
    const away = (1 - p) ** 3
    g.position.set(x, y + away * 5 + (still ? 0 : Math.sin(t * 1.1) * 0.05), z)
    g.rotation.set(0, away * Math.PI * 6 + (still ? 0 : Math.sin(t * 0.7) * 0.28 * p), 0)
    g.scale.setScalar(scale * (0.4 + p * 0.6))
    if (before < 1.1 && t >= 1.1) for (const [colour, speed] of [['#ffd447', 4], ['#ffffff', 3]] as const) sparkle(new THREE.Vector3(x, y, z + 0.3), colour, 26, speed)
  })
  return <mesh geometry={coin} material={smooth} castShadow ref={group} onClick={() => { time.current = 0; play('found') }}><mesh geometry={relief} material={white} /></mesh>
}

const basket = sculpt([
  { shape: box, colour: '#b9773a', at: [0, -1.72, 0], size: [0.46, 0.34, 0.46] }, { shape: box, colour: '#8a5427', at: [0, -1.54, 0], size: [0.54, 0.08, 0.54] },
  ...[-1, 1].flatMap((a) => [-1, 1].map((b): Part => ({ shape: rod, colour: '#6b4a2e', at: [a * 0.27, -1.22, b * 0.27], turn: [b * -0.16, 0, a * 0.16], size: [0.018, 0.68, 0.018] }))),
  { shape: ball, colour: GOLD, at: [0, -0.98, 0], size: [0.38, 0.1, 0.38] },
])

/** A hot-air balloon of the class, over the map of the world. */
export function Balloon({ position: [x, y, z], scale }: { position: [number, number, number]; scale: number }) {
  const group = useRef<THREE.Group>(null)
  const gl = useThree((s) => s.gl)
  const skin = useMemo(() => {
    const texture = paint(2048, 1024, (g) => {
      for (let i = 0; i < 16; i++) {
        g.fillStyle = i % 2 ? '#0f6c74' : '#0d5c63'
        g.fillRect(i * 128, 0, 128, 1024)
      }
      g.fillStyle = GOLD
      g.fillRect(0, 0, 2048, 150)
      g.fillRect(0, 800, 2048, 224)
      g.fillStyle = '#ffffff'
      // On the front and on the back.
      for (const middle of [512, 1536]) {
        g.save()
        g.translate(middle, 470)
        g.scale(500 / HEIGHT, 500 / HEIGHT)
        g.translate(-WIDTH / 2, -HEIGHT / 2)
        for (const d of MARK) g.fill(new Path2D(d))
        g.restore()
      }
    })
    texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
    return texture
  }, [gl])
  useFrame(({ clock }) => {
    const t = still ? 0 : clock.elapsedTime
    // Leaning back, because the map is seen from above.
    group.current?.position.set(x + Math.sin(t * 0.21) * 0.6, y + Math.sin(t * 0.6) * 0.25, z)
    group.current?.rotation.set(-0.5, Math.sin(t * 0.33) * 0.3, Math.sin(t * 0.8) * 0.03)
  })
  return (
    <group ref={group} scale={scale}>
      <mesh scale={[1, 1.12, 1]} castShadow raycast={() => null}><sphereGeometry args={[1, 40, 28]} /><meshLambertMaterial map={skin} /></mesh>
      <mesh geometry={basket} material={smooth} castShadow raycast={() => null} />
    </group>
  )
}
