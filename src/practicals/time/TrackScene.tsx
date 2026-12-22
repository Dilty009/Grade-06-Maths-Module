import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { useCharacter } from '../../character'
import { BOY, GIRL } from '../../wardrobe'
import Figure, { type Pose } from '../../three/people/Figure'
import Plate from '../../three/Plate'
import { box, rod, sculpt, smooth, type Part } from '../../three/sculpt'

export interface Run { seconds: number; /** performance.now() when it began. */ began: number; pace: number }
const [START, END] = [-3.1, 2.1]
const track = sculpt([
  { shape: box, colour: '#8ed081', at: [0, 0.03, 1], size: [7.7, 0.06, 7.4] }, { shape: box, colour: '#d2683f', at: [0, 0.07, 1.1], size: [7.7, 0.06, 2.5] },
  ...[-0.12, 1.1, 2.32].map((z): Part => ({ shape: box, colour: '#fff', at: [0, 0.105, z], size: [7.7, 0.01, 0.07] })),
  { shape: box, colour: '#fff', at: [START, 0.105, 1.1], size: [0.1, 0.01, 2.5] },
  ...Array.from({ length: 20 }, (_, i): Part => ({ shape: box, colour: (i + Math.floor(i / 10)) % 2 ? '#23303a' : '#fff', at: [END + Math.floor(i / 10) * 0.2, 0.105, -0.02 + (i % 10) * 0.25], size: [0.2, 0.01, 0.25] })),
  ...[-0.35, 2.55].map((z): Part => ({ shape: rod, colour: '#55606b', at: [END + 0.1, 1.05, z], size: [0.06, 2, 0.06] })), { shape: box, colour: '#e2332b', at: [END + 0.1, 1.95, 1.1], size: [0.08, 0.42, 2.9] },
])

/** A friend walks or runs a hundred metres while the child holds the stopwatch. */
export default function TrackScene({ run, screen, closed }: { run: Run | null; screen: string; closed: boolean }) {
  const mover = useRef<THREE.Group>(null)
  const beat = useRef(0)
  const body = useCharacter((s) => s.character?.body) === 'girl' ? BOY : GIRL
  const share = () => (run ? Math.min(1.24, (performance.now() - run.began) / 1000 / run.seconds) : 0)
  useFrame(() => {
    if (mover.current) mover.current.position.x = START + (END - START) * share()
  })
  const act = (pose: Pose, _: number, step: number) => {
    const s = share()
    if (!run || s >= 1.24) {
      pose.laugh = s > 0
      return
    }
    beat.current += step * run.pace
    const swing = Math.sin(beat.current)
    const wide = run.pace > 12 ? 1 : 0.6
    pose.leg = [swing * wide, -swing * wide]
    pose.forward = [-swing * wide, swing * wide]
    pose.elbow = run.pace > 8 ? [-1.4, -1.4] : [-0.3, -0.3]
    pose.height = Math.abs(Math.cos(beat.current)) * 0.09 * wide
    pose.pace = 30
  }
  if (closed) return null
  return (
    <>
      <mesh geometry={track} material={smooth} castShadow receiveShadow raycast={() => null} />
      <group ref={mover} position={[START, 0.1, 1.35]}><Figure who={body} act={act} rotation={[0, Math.PI / 2.4, 0]} scale={0.95} /></group>
      <Plate text="100 m" colour="#fff3c9" ink="#12343b" width={1.7} height={0.6} position={[0, 0.3, -1.2]} rotation-x={-0.7} />
      <Plate text={screen} colour="#c9e6c4" ink="#17331f" width={3.6} height={0.95} position={[0, 0.5, 3.9]} rotation-x={-0.8} />
    </>
  )
}
