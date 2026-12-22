import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { still } from '../../lib/motion'
import { spring } from '../../three/motion'
import { paint, write } from '../../three/paint'
import { ball, box, rod, sculpt, smooth, type Part } from '../../three/sculpt'
import { sparkle } from '../../three/Sparkles'
import { handTip } from '../../three/world'
import { CARRIED, countIn, type Farm, type Piece } from './harvest'
import { COLUMN_COLOUR } from './text'

const WIDTH = 7.5
const ROW = 0.58
const TRAY = { from: -2.05, to: 3.2 }
const ANSWER_Z = 4.05
const MOST = 48

const RED = '#e8432e', LEAF = '#3d9a4b', WOOD = '#c98b4a', DARK = '#2b3440'
const heap = (y: number, wide: number, deep: number): Part[] => [-1, 0, 1].flatMap((x) => [-0.5, 0.5].map((z): Part => ({ shape: ball, colour: RED, at: [x * wide, y, z * deep], size: 0.075 })))
const wheels = (x: number, z: number): Part[] => [-x, x].flatMap((a) => [-z, z].map((b): Part => ({ shape: rod, colour: DARK, at: [a, 0.07, b], turn: [Math.PI / 2, 0, 0], size: [0.07, 0.05, 0.07] })))
/** One tomato, then ten times as much each time: a net, a crate, a barrel, a cart and a lorry. */
const GOODS = [
  [{ shape: ball, colour: RED, at: [0, 0.16, 0], size: [0.18, 0.155, 0.18] }, { shape: box, colour: LEAF, at: [0, 0.31, 0], size: [0.15, 0.03, 0.05] }, { shape: box, colour: LEAF, at: [0, 0.31, 0], size: [0.05, 0.03, 0.15] }],
  [{ shape: ball, colour: '#f2a03d', at: [0, 0.16, 0], size: [0.19, 0.17, 0.17] }, { shape: rod, colour: '#c2262f', at: [0, 0.32, 0], size: [0.05, 0.05, 0.05] }, { shape: ball, colour: '#f2a03d', at: [0, 0.38, 0], size: [0.1, 0.05, 0.09] }],
  [{ shape: box, colour: WOOD, at: [0, 0.12, 0], size: [0.4, 0.22, 0.32] }, { shape: box, colour: '#a86c30', at: [0, 0.12, 0], size: [0.42, 0.05, 0.34] }, ...heap(0.25, 0.12, 0.15)],
  [{ shape: rod, colour: '#8a5a9e', at: [0, 0.18, 0], size: [0.17, 0.36, 0.17] }, { shape: rod, colour: '#f3d36b', at: [0, 0.1, 0], size: [0.178, 0.04, 0.178] }, { shape: rod, colour: '#f3d36b', at: [0, 0.27, 0], size: [0.178, 0.04, 0.178] }, ...heap(0.37, 0.07, 0.12)],
  [{ shape: box, colour: '#2f73d0', at: [0, 0.2, 0], size: [0.4, 0.16, 0.26] }, ...wheels(0.12, 0.14), ...heap(0.3, 0.12, 0.12)],
  [{ shape: box, colour: '#2fb0c9', at: [0.13, 0.23, 0], size: [0.14, 0.26, 0.24] }, { shape: box, colour: '#fff3dc', at: [-0.08, 0.22, 0], size: [0.27, 0.22, 0.26] }, { shape: box, colour: '#fff3dc', at: [0.17, 0.29, 0], size: [0.08, 0.09, 0.25] }, ...wheels(0.13, 0.12)],
].map((parts) => sculpt(parts as Part[]))

function plan(columns: number) {
  const pitch = WIDTH / columns
  const gap = Math.min(0.58, (pitch - 0.14) / 3)
  return {
    pitch, size: Math.min(gap / 0.48, 1.2),
    x: (place: number) => ((columns - 1) / 2 - place) * pitch,
    home(target: THREE.Vector3, piece: Piece) {
      const carried = piece.slot === CARRIED
      const row = carried ? -1 : Math.floor(piece.slot / 3)
      target.set(this.x(piece.place) + (carried ? 0 : (piece.slot % 3) - 1) * gap, 0.08, -1.05 + row * ROW + (row > 2 ? 0.25 : 0))
    },
  }
}
type Plan = ReturnType<typeof plan>
interface Motion { at: THREE.Vector3; speed: THREE.Vector3; size: number; wait: number; born: boolean; gone: boolean }

/** All the goods. Each kind is one draw, whatever its number. */
function Goods({ farm, layout }: { farm: Farm; layout: Plan }) {
  const meshes = useRef<(THREE.InstancedMesh | null)[]>([])
  const motions = useMemo(() => new Map<number, Motion>(), [])
  const tools = useMemo(() => ({ target: new THREE.Vector3(), matrix: new THREE.Matrix4(), turn: new THREE.Quaternion(), scale: new THREE.Vector3() }), [])
  useFrame(({ clock }, delta) => {
    const step = Math.min(delta, 0.05)
    const used = GOODS.map(() => 0)
    const full = farm.job.sign === '+' && countIn(farm, farm.column) > 9
    for (const piece of farm.pieces) {
      let m = motions.get(piece.id)
      if (!m) {
        m = { at: new THREE.Vector3(), speed: new THREE.Vector3(), size: 0, wait: piece.tray === undefined ? 0.3 + piece.id * 0.022 : 0.42, born: false, gone: false }
        motions.set(piece.id, m)
      }
      if (m.gone) continue
      m.wait -= step
      if (m.wait > 0 && !still) continue
      if (!m.born) {
        m.born = true
        if (piece.tray === undefined) {
          m.at.copy(handTip)
          m.speed.set((Math.random() - 0.5) * 6, 8, 4)
        } else {
          m.at.set(layout.x(piece.tray), 1.2, 0.4)
          m.speed.set((Math.random() - 0.5) * 5, 5, (Math.random() - 0.5) * 5)
          if (piece.slot === CARRIED || piece.slot === 9) sparkle(m.at, COLUMN_COLOUR[piece.place], 40, 3)
        }
      }
      const { target } = tools
      if (piece.state === 'here') layout.home(target, piece)
      else if (piece.state === 'packed') target.set(layout.x(piece.tray!), 1.2, 0.4)
      else target.copy(handTip)
      // Ten or more are restless until they are packed.
      if (full && !still && piece.state === 'here' && piece.place === farm.column) target.y += Math.abs(Math.sin(clock.elapsedTime * 7 + piece.slot)) * 0.1
      spring(m.at, m.speed, target, delta, piece.state === 'here' ? 130 : 90, 15)
      if (piece.state === 'here' && m.at.y < 0.06) {
        m.at.y = 0.06
        m.speed.y = Math.abs(m.speed.y) * 0.3
      }
      const leaving = piece.state !== 'here' && (still || m.at.distanceToSquared(target) < 0.35)
      m.size = THREE.MathUtils.lerp(m.size, leaving ? 0 : 1, still ? 1 : 1 - Math.exp(-13 * step))
      if (leaving && m.size < 0.03) {
        m.gone = true
        continue
      }
      const mesh = meshes.current[piece.place]
      if (!mesh || used[piece.place] >= MOST) continue
      tools.matrix.compose(m.at, tools.turn, tools.scale.setScalar(m.size * layout.size))
      mesh.setMatrixAt(used[piece.place]++, tools.matrix)
    }
    meshes.current.forEach((mesh, place) => {
      if (!mesh) return
      mesh.count = used[place]
      mesh.instanceMatrix.needsUpdate = true
    })
  })
  return GOODS.slice(0, farm.columns).map((shape, place) => (
    <instancedMesh key={place} ref={(mesh) => { meshes.current[place] = mesh }} args={[shape, smooth, MOST]} count={0} frustumCulled={false} castShadow raycast={() => null} />
  ))
}

function Tray({ place, layout, active, onTouch }: { place: number; layout: Plan; active: boolean; onTouch(): void }) {
  const group = useRef<THREE.Group>(null)
  const arrow = useRef<THREE.Mesh>(null)
  const inside = useRef<THREE.MeshLambertMaterial>(null)
  const wide = layout.pitch - 0.1
  const colour = COLUMN_COLOUR[place]
  const label = useMemo(() => paint(300, 100, (g) => {
    g.fillStyle = colour
    g.fillRect(0, 0, 300, 100)
    g.fillStyle = '#fff'
    write(g, String(10 ** place).replace(/(\d)(?=(\d{3})+$)/g, '$1 '), 150, 50, place > 4 ? 74 : 84)
  }), [place, colour])
  useEffect(() => () => label.dispose(), [label])
  const shape = useMemo(() => new RoundedBoxGeometry(wide, 0.08, TRAY.to - TRAY.from, 2, 0.04), [wide])
  useEffect(() => () => shape.dispose(), [shape])
  const lit = useMemo(() => ({ on: new THREE.Color('#fff0b3'), off: new THREE.Color('#fff9ea') }), [])
  useFrame(({ clock }) => {
    inside.current?.color.lerp(active ? lit.on : lit.off, 0.15)
    if (arrow.current) arrow.current.position.z = TRAY.to + 0.55 + (still ? 0 : Math.abs(Math.sin(clock.elapsedTime * 4)) * 0.25)
  })
  return (
    <group
      ref={group} position={[layout.x(place), 0, 0]}
      onClick={(e) => { if (e.delta < 9) onTouch() }}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = '' }}
    >
      <mesh geometry={shape} position={[0, 0.02, (TRAY.from + TRAY.to) / 2]} receiveShadow castShadow><meshLambertMaterial color={colour} /></mesh>
      <mesh position={[0, 0.062, (TRAY.from + TRAY.to) / 2]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[wide - 0.1, TRAY.to - TRAY.from - 0.1]} /><meshLambertMaterial ref={inside} color="#fff9ea" />
      </mesh>
      <mesh position={[0, 0.24, TRAY.from - 0.22]} rotation-x={-0.95}>
        <planeGeometry args={[Math.min(wide, 1.35), Math.min(wide, 1.35) / 3]} /><meshLambertMaterial map={label} />
      </mesh>
      {active && <mesh ref={arrow} position={[0, 0.3, TRAY.to + 0.55]} rotation-x={-Math.PI / 2}><coneGeometry args={[0.26, 0.5, 4]} /><meshBasicMaterial color="#ff8a1f" /></mesh>}
    </group>
  )
}

const tile = new RoundedBoxGeometry(1, 0.26, 1, 3, 0.08)
const face = new THREE.PlaneGeometry(0.86, 0.86)

/** A written digit of the answer, which drops in front of its tray. */
function Answer({ digit, place, layout }: { digit: number; place: number; layout: Plan }) {
  const group = useRef<THREE.Group>(null)
  const size = Math.min(0.95, layout.pitch * 0.8)
  const colour = COLUMN_COLOUR[place]
  const texture = useMemo(() => paint(160, 160, (g) => {
    g.fillStyle = colour
    g.fillRect(0, 0, 160, 160)
    g.fillStyle = '#fff'
    write(g, String(digit), 80, 80, 152)
  }), [digit, colour])
  useEffect(() => () => texture.dispose(), [texture])
  const motion = useMemo(() => ({ at: new THREE.Vector3(layout.x(place), 3.4, ANSWER_Z), speed: new THREE.Vector3(), target: new THREE.Vector3(layout.x(place), 0.14, ANSWER_Z), landed: false }), [layout, place])
  useFrame((_, delta) => {
    spring(motion.at, motion.speed, motion.target, delta, 170, 13)
    if (motion.at.y < 0.12) {
      motion.at.y = 0.12
      motion.speed.y = Math.abs(motion.speed.y) * 0.4
      if (!motion.landed) sparkle(motion.at, colour)
      motion.landed = true
    }
    group.current?.position.copy(motion.at)
  })
  return (
    <group ref={group} position={[layout.x(place), 3.4, ANSWER_Z]} scale={size}>
      <mesh geometry={tile} castShadow><meshLambertMaterial color={colour} /></mesh>
      <mesh geometry={face} rotation-x={-Math.PI / 2} position-y={0.135}><meshLambertMaterial map={texture} /></mesh>
    </group>
  )
}

export default function HarvestScene({ farm, onTouch }: { farm: Farm; onTouch(place: number): void }) {
  const layout = useMemo(() => plan(farm.columns), [farm.columns])
  return (
    <>
      {Array.from({ length: farm.columns }, (_, place) => (
        <Tray key={place} place={place} layout={layout} active={place === farm.column} onTouch={() => onTouch(place)} />
      ))}
      <Goods farm={farm} layout={layout} />
      {farm.digits.map((digit, place) => <Answer key={place} digit={digit} place={place} layout={layout} />)}
    </>
  )
}
