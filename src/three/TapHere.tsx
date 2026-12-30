import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import { paint } from './paint'
import { useWorld } from './world'

const ring = new THREE.RingGeometry(0.8, 1, 40)
/** Where the tip of the finger is in the picture, from the bottom left. */
const CENTRE = new THREE.Vector2(0.4, 0.95)

/** A hand in a white glove with the finger up. */
const drawHand = () => paint(256, 320, (g) => {
  g.lineJoin = g.lineCap = 'round'
  const outline = () => {
    g.beginPath()
    g.moveTo(78, 190)
    g.lineTo(78, 40)
    g.arc(102, 40, 24, Math.PI, 0)
    g.lineTo(126, 122)
    g.arc(148, 124, 22, Math.PI, 0)
    g.arc(190, 136, 20, Math.PI, 0)
    g.arc(227, 154, 17, Math.PI, 0)
    g.lineTo(244, 214)
    g.quadraticCurveTo(242, 262, 214, 276)
    g.lineTo(112, 276)
    g.quadraticCurveTo(84, 262, 62, 226)
    g.lineTo(28, 184)
    g.quadraticCurveTo(14, 160, 36, 152)
    g.quadraticCurveTo(54, 150, 78, 190)
    g.closePath()
  }
  outline()
  g.strokeStyle = '#12343b'
  g.lineWidth = 20
  g.stroke()
  g.fillStyle = '#fff'
  g.fill()
  g.lineWidth = 6
  g.beginPath()
  for (const [x, y] of [[126, 130], [170, 140], [210, 156]]) {
    g.moveTo(x, y)
    g.lineTo(x, y + 44)
  }
  g.stroke()
  g.fillStyle = '#e0403f'
  g.lineWidth = 10
  g.beginPath()
  g.roundRect(100, 272, 126, 40, 12)
  g.stroke()
  g.fill()
})

type Point = [number, number, number]
interface Props {
  at: Point
  /** Where the hand pulls something to. Without it, the hand only taps. */
  to?: Point
  /** Slides to and fro without letting go, where the right place is for the child to find. */
  sway?: boolean
  size?: number
}

const soft = (t: number) => { const u = Math.min(Math.max(t, 0), 1); return u * u * (3 - 2 * u) }
/** How far the hand is on its way, and how high it is lifted, both from 0 to 1, for a moment of one round. */
function pose(beat: number, { to, sway }: Pick<Props, 'to' | 'sway'>) {
  // Down quickly, a short rest on the table, and up again.
  if (!to) return { way: 0, lifted: beat < 0.3 ? 1 - (beat / 0.3) ** 2 : beat < 0.45 ? 0 : Math.sin(((beat - 0.45) / 0.55) * (Math.PI / 2)) }
  if (sway) return { way: beat < 0.5 ? soft(beat * 2) : soft(2 - beat * 2), lifted: 0 }
  // Down on the thing, over to its place, up, and back through the air.
  return { way: beat < 0.8 ? soft((beat - 0.2) / 0.42) : 1 - soft((beat - 0.8) / 0.2), lifted: beat < 0.14 ? 1 - beat / 0.14 : beat < 0.68 ? 0 : soft((beat - 0.68) / 0.12) }
}

/**
 * Shows a child what to do on the table: a hand taps on a thing, or pulls it to its place. It is seen only while the
 * practical asks for it with its `guide`.
 */
export default function TapHere(props: Props) {
  return useWorld((s) => s.hand) ? <Hand {...props} /> : null
}

function Hand({ at, to, sway, size = 1.5 }: Props) {
  const hand = useRef<THREE.Sprite>(null)
  const wave = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>>(null)
  const picture = useMemo(drawHand, [])
  useEffect(() => () => picture.dispose(), [picture])
  const age = useRef(0)
  useFrame((_, delta) => {
    age.current += Math.min(delta, 0.05)
    const long = !to ? 1.5 : sway ? 4 : 2.8
    const beat = (age.current % long) / long
    const { way, lifted } = still ? { way: 0, lifted: 0 } : pose(beat, { to, sway })
    const spot = at.map((n, i) => n + ((to ?? at)[i] - n) * way)
    const grown = still ? 1 : Math.min(age.current * 4, 1)
    if (hand.current) {
      hand.current.position.set(spot[0] + lifted * 0.18, spot[1], spot[2] + lifted * 0.55)
      hand.current.scale.set(size * 0.8 * grown, size * grown * (lifted ? 1 : 0.94), 1)
    }
    if (wave.current) {
      // A tap sends out a ring. A finger that holds on keeps a small one around it.
      const spread = still ? 0.6 : to ? 0.35 : beat < 0.3 ? 0 : (beat - 0.3) / 0.7
      wave.current.position.set(spot[0], spot[1], spot[2])
      wave.current.scale.setScalar(0.15 + spread * 0.75)
      wave.current.material.opacity = still ? 0.9 : to ? 1 - lifted : beat < 0.3 ? 0 : 1 - spread
    }
  })
  return (
    <>
      <mesh ref={wave} geometry={ring} position={at} rotation-x={-Math.PI / 2} renderOrder={20} raycast={() => null}>
        <meshBasicMaterial color="#ff6a00" transparent opacity={0} depthTest={false} />
      </mesh>
      <sprite ref={hand} center={CENTRE} position={at} renderOrder={21} raycast={() => null} scale={0}>
        <spriteMaterial map={picture} transparent depthTest={false} />
      </sprite>
    </>
  )
}
