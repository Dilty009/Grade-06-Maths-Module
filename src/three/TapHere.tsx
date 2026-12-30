import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import { paint } from './paint'

const ring = new THREE.RingGeometry(0.8, 1, 40)
/** Seconds from one tap to the next. */
const BEAT = 1.5
/** Where the tip of the finger is in the picture, from the bottom left. */
const TIP = [0.4, 0.95] as const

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

/** Shows a child that something on the table is to be pressed: a hand taps on it, and rings spread from its finger. */
export default function TapHere({ at, size = 1.5 }: { at: [number, number, number]; size?: number }) {
  const hand = useRef<THREE.Sprite>(null)
  const wave = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>>(null)
  const picture = useMemo(drawHand, [])
  useEffect(() => () => picture.dispose(), [picture])
  const began = useRef<number>(null)
  useFrame(({ clock }) => {
    began.current ??= clock.elapsedTime
    const t = clock.elapsedTime - began.current
    const beat = (t % BEAT) / BEAT
    // Down quickly, a short rest on the table, and up again.
    const lifted = still ? 0 : beat < 0.3 ? 1 - (beat / 0.3) ** 2 : beat < 0.45 ? 0 : Math.sin(((beat - 0.45) / 0.55) * (Math.PI / 2))
    const grown = still ? 1 : Math.min(t * 4, 1)
    if (hand.current) {
      hand.current.position.set(at[0] + lifted * 0.18, at[1], at[2] + lifted * 0.55)
      hand.current.scale.set(size * 0.8 * grown, size * grown * (1 - (lifted ? 0 : 0.06)), 1)
    }
    if (wave.current) {
      const spread = still ? 0.6 : beat < 0.3 ? 0 : (beat - 0.3) / 0.7
      wave.current.scale.setScalar(0.15 + spread * 0.75)
      wave.current.material.opacity = still ? 0.9 : beat < 0.3 ? 0 : 1 - spread
    }
  })
  return (
    <>
      <mesh ref={wave} geometry={ring} position={[at[0], at[1], at[2]]} rotation-x={-Math.PI / 2} renderOrder={20} raycast={() => null}>
        <meshBasicMaterial color="#ff6a00" transparent opacity={0} depthTest={false} />
      </mesh>
      <sprite ref={hand} center={new THREE.Vector2(...TIP)} renderOrder={21} raycast={() => null} scale={0}>
        <spriteMaterial map={picture} transparent depthTest={false} />
      </sprite>
    </>
  )
}
