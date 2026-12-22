import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useMemo, useRef, useState } from 'react'
import { readJson, writeJson } from '../lib/storage'
import { Sea, Sky } from './Air'
import Islands, { layOut } from './Islands'
import Rig from './Rig'
import Sparkles from './Sparkles'
import Table from './Table'
import { useWorld } from './world'

const LEVELS = [2, 1.5, 1.15, 0.85]
// `?quality=high` keeps full sharpness, for judging the picture on a slow machine.
const fixed = new URLSearchParams(location.search).get('quality') === 'high'

/** Draws fewer pixels when the device cannot keep up, and remembers that for next time. */
function Pace({ level, onSlow }: { level: number; onSlow(): void }) {
  const seen = useRef({ frames: 0, time: 0, slow: 0 })
  useFrame((_, delta) => {
    const s = seen.current
    // A long gap is a hidden tab or a loading pause, not a slow device.
    if (fixed || delta > 0.4 || level === LEVELS.length - 1) return
    s.frames++
    s.time += delta
    if (s.frames < 45) return
    s.slow = s.time / s.frames > 1 / 38 ? s.slow + 1 : 0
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
  const table = shot === 'lesson' || shot === 'play'
  const shores = useMemo(() => (table ? [{ x: 0, z: 0, radius: 8.55 }] : places.map((p) => ({ ...p, radius: p.radius + 0.55 }))), [table, places])
  return (
    <>
      <Rig places={places} />
      <Sky wide={!table} />
      <Sea shores={shores} />
      {table ? <Table /> : <Islands places={places} />}
      {table && <Suspense fallback={null}>{content}</Suspense>}
      <Sparkles />
    </>
  )
}

/** The one 3D world behind every screen that a child sees. */
export default function Universe() {
  const showing = useWorld((s) => s.shot !== null)
  const [level, setLevel] = useState(() => (fixed ? 0 : Math.min(readJson('g6.sharpness', 0), LEVELS.length - 1)))
  return (
    <div className="universe" aria-hidden="true">
      <Canvas
        flat shadows="percentage" frameloop={showing ? 'always' : 'never'} dpr={Math.min(devicePixelRatio, LEVELS[level])}
        camera={{ fov: 36, near: 0.5, far: 300, manual: true }} style={{ touchAction: 'none' }}
      >
        <Pace level={level} onSlow={() => { writeJson('g6.sharpness', level + 1); setLevel(level + 1) }} />
        <Everything />
      </Canvas>
    </div>
  )
}
