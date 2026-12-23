import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useMemo, useRef, useState } from 'react'
import { readJson, writeJson } from '../lib/storage'
import { Sea, Sky } from './Air'
import Islands from './Islands'
import Award from './Award'
import FittingRoom from './FittingRoom'
import Gala from './Gala'
import Palace from './Palace'
import { layOut, palaceSpot, turtleSpot } from './places'
import Rig from './Rig'
import Space from './Space'
import Sparkles from './Sparkles'
import Table from './Table'
import Turtle from './Turtle'
import { swimmer, useWorld } from './world'

const LEVELS = [2, 1.6, 1.3]
// `?quality=high` keeps full sharpness, for judging the picture on a slow machine.
const fixed = new URLSearchParams(location.search).get('quality') === 'high'

/** Draws fewer pixels when the device cannot keep up, and remembers that for next time. */
function Pace({ level, onSlow }: { level: number; onSlow(): void }) {
  const seen = useRef({ frames: 0, time: 0, slow: 0 })
  useFrame((_, delta) => {
    const s = seen.current
    // Phones that save power show 30 pictures a second whatever is drawn, so only less than that counts as slow.
    // A long gap is a hidden tab or a loading pause, not a slow device.
    if (fixed || delta > 0.4 || level === LEVELS.length - 1) return
    s.frames++
    s.time += delta
    if (s.frames < 45) return
    s.slow = s.time / s.frames > 1 / 27 ? s.slow + 1 : 0
    s.frames = s.time = 0
    if (s.slow < 2) return
    s.slow = 0
    onSlow()
  })
  return null
}

function Everything() {
  const shot = useWorld((s) => s.shot)
  const content = useWorld((s) => s.content)
  const tall = useThree((s) => s.size.width < s.size.height * 1.05)
  const places = useMemo(() => layOut(tall), [tall])
  const turtle = useMemo(() => turtleSpot(tall), [tall])
  const palace = useMemo(() => palaceSpot(tall), [tall])
  const bridge = useWorld((s) => s.bridge !== 'no')
  const country = useWorld((s) => s.country)
  const table = shot === 'lesson' || shot === 'play'
  const shores = useMemo(() => (table ? [{ x: 0, z: 0, radius: 8.55 }] : [...places.map((p) => ({ ...p, radius: p.radius + 0.55 })), swimmer, ...(bridge ? [{ ...palace, radius: palace.radius + 0.55 }] : [])]), [table, places, bridge, palace])
  const light = useMemo(() => {
    if (table) return { centre: [0, 0] as [number, number], reach: 7.5 }
    if (shot === 'shell' || shot === 'award') return { centre: [turtle.x, turtle.z] as [number, number], reach: 6 }
    if (shot === 'palace') return { centre: [palace.x, palace.z] as [number, number], reach: 6 }
    const lit = shot === 'world' || shot === 'gala' ? places : places.filter((p) => p.country === (shot === 'map' ? country ?? 0 : 0))
    const middle = (axis: 'x' | 'z') => (Math.min(...lit.map((p) => p[axis])) + Math.max(...lit.map((p) => p[axis]))) / 2
    const centre: [number, number] = [middle('x'), middle('z')]
    return { centre, reach: Math.max(...lit.map((p) => Math.hypot(p.x - centre[0], p.z - centre[1]))) + 4 }
  }, [table, shot, places, turtle, palace, country])
  if (shot === 'space' || shot === 'login' || shot === 'choose') return <><Rig places={places} turtle={turtle} palace={palace} /><Space /><Sparkles /></>
  if (shot === 'dress') return <><Rig places={places} turtle={turtle} palace={palace} /><FittingRoom /><Sparkles /></>
  return (
    <>
      {shot === 'gala' && <Gala places={places} palace={palace} tall={tall} />}
      {shot === 'award' && <Award home={turtle} />}
      <Rig places={places} turtle={turtle} palace={palace} />
      <Sky wide={!table} {...light} />
      <Sea shores={shores} />
      {table ? <Table /> : <><Islands places={places} /><Turtle home={turtle} places={places} tall={tall} />{bridge && <Palace places={places} spot={palace} />}</>}
      {table && <Suspense fallback={null}>{content}</Suspense>}
      <Sparkles />
    </>
  )
}

/** The one 3D world behind every screen that a child sees. */
export default function Universe() {
  const showing = useWorld((s) => s.shot !== null)
  const [level, setLevel] = useState(() => (fixed ? 0 : Math.min(readJson('g6.sharp', 0), LEVELS.length - 1)))
  return (
    <div className="universe" aria-hidden="true">
      <Canvas
        flat shadows="percentage" frameloop={showing ? 'always' : 'never'} dpr={Math.min(devicePixelRatio, LEVELS[level])}
        camera={{ fov: 36, near: 0.5, far: 300, manual: true }} style={{ touchAction: 'none' }}
      >
        <Pace level={level} onSlow={() => { writeJson('g6.sharp', level + 1); setLevel(level + 1) }} />
        <Everything />
      </Canvas>
    </div>
  )
}
