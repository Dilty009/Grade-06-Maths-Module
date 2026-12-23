import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useCharacter } from '../character'
import { countryOf } from '../countries'
import { still } from '../lib/motion'
import { play } from '../lib/sound'
import { LESSONS } from '../practicals/catalog'
import { cloud } from './Air'
import { Padlock } from './CountryMark'
import { stick } from './Islands'
import Child from './people/Child'
import Arrival from './Arrival'
import { BEHIND, dock, FLIGHT, FAR, globes, LEAN, risen, top, type Globe } from './planets'
import { Glass, lamp, saucer, bright } from './saucer'
import { bush, dice, islandParts, LANDS, palmParts, TOYS, TREES } from './scenery'
import { ball, bead, cone, faceted, pebble, rod, sculpt, smooth, type Part } from './sculpt'
import { sparkle } from './Sparkles'
import { labels, useWorld } from './world'

const UP = new THREE.Vector3(0, 1, 0)
/** A direction from the middle of a planet, by its latitude and longitude in degrees. 0, 0 is towards the camera. */
const way = (lat: number, lon: number) => new THREE.Vector3(0, 0, 1).applyEuler(new THREE.Euler(-lat * THREE.MathUtils.DEG2RAD, lon * THREE.MathUtils.DEG2RAD, 0, 'YXZ'))
/** Evenly spread directions. */
const spread = (count: number) => Array.from({ length: count }, (_, i) => {
  const y = 1 - (2 * i + 1) / count, r = Math.sqrt(1 - y * y), a = i * 2.39996
  return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)
})
/** Sets something that was made for flat ground upright on a planet with radius 1. */
function plant(parts: Part[], direction: THREE.Vector3, size: number, height = 0, spin = 0) {
  const turn = new THREE.Quaternion().setFromUnitVectors(UP, direction).multiply(new THREE.Quaternion().setFromAxisAngle(UP, spin))
  return sculpt(parts).applyMatrix4(new THREE.Matrix4().compose(direction.clone().multiplyScalar(1 + height), turn, new THREE.Vector3(size, size, size)))
}

// ---- The first planet: the sea and the islands of the map ----

const PLACES = [[-30, -26], [6, -34], [-8, 8], [28, 34], [-26, 42], [36, -4], [34, -68], [-2, 74]]
const archipelago = () => mergeGeometries([
  ...[0, 180].flatMap((side) => LESSONS.map(({ id }, i) => {
    const c = countryOf(id), [lat, lon] = PLACES[i % PLACES.length]
    return plant([...islandParts(1.75, i * 91 + 7, LANDS[c % LANDS.length]), ...TREES[c % TREES.length](-1, -0.8, 0.8), ...bush(1.1, -0.6, 0.8), ...TOYS[id]], way(lat, lon + side), 0.125, 0.135)
  })),
  // Where the child stands.
  plant([...islandParts(1.7, 11), ...palmParts(-1.1, -0.5, 0.75), ...bush(1.05, -0.4, 0.8)], UP, 0.15, 0.1),
])!

// ---- The second planet: a jungle ----

function jungle() {
  const roll = dice(41)
  const ground = new THREE.IcosahedronGeometry(1, 14)
  const at = ground.getAttribute('position'), p = new THREE.Vector3(), shade = new THREE.Color()
  const colours = new Float32Array(at.count * 3)
  const [river, low, high] = ['#2bb5b0', '#3f9f45', '#79c94f'].map((c) => new THREE.Color(c))
  for (let i = 0; i < at.count; i++) {
    p.fromBufferAttribute(at, i)
    const bumps = Math.sin(p.x * 5.1 + 1) * Math.sin(p.y * 4.3 + 2) * Math.sin(p.z * 4.7)
    const wet = Math.abs(p.y * 0.9 + Math.sin(p.x * 3.2 + p.z * 1.6) * 0.32) < 0.07
    p.multiplyScalar(wet ? 0.965 : 1 + bumps * 0.05)
    at.setXYZ(i, p.x, p.y, p.z)
    if (wet) shade.copy(river)
    else shade.lerpColors(low, high, THREE.MathUtils.clamp(0.5 + bumps * 1.3, 0, 1))
    shade.toArray(colours, i * 3)
  }
  ground.setAttribute('color', new THREE.BufferAttribute(colours, 3))
  ground.deleteAttribute('uv')
  ground.computeVertexNormals()
  const giant = (colour: string): Part[] => [
    { shape: rod, colour: '#6b4526', at: [0, 0.6, 0], size: [0.16, 1.3, 0.16] },
    ...[[0, 1.6, 0, 0.8], [0.6, 1.3, 0.2, 0.55], [-0.55, 1.35, 0.25, 0.58], [0.1, 1.3, -0.55, 0.55]].map(([x, y, z, r]): Part => ({ shape: pebble, colour, at: [x, y, z], size: [r, r * 0.8, r] })),
  ]
  const bloom = (colour: string): Part[] => [
    { shape: rod, colour: '#2f8a45', at: [0, 0.4, 0], size: [0.06, 0.8, 0.06] },
    ...[0, 1, 2, 3, 4].map((i): Part => ({ shape: bead, colour, at: [Math.cos(i * 1.257) * 0.36, 0.85, Math.sin(i * 1.257) * 0.36], size: [0.3, 0.12, 0.3] })), { shape: ball, colour: '#ffd447', at: [0, 0.92, 0], size: 0.2 },
  ]
  const plants = spread(120).filter((d) => Math.abs(d.y * 0.9 + Math.sin(d.x * 3.2 + d.z * 1.6) * 0.32) > 0.14).map((d, i) => {
    const size = 0.075 + roll() * 0.04, spin = roll() * 6
    if (i % 7 === 0) return plant(palmParts(0, 0, 0.9), d, size * 1.1, -0.01, spin)
    if (i % 5 === 0) return plant(bloom(['#ff5f9e', '#ff9f43', '#b77bff'][i % 3]), d, size * 1.2, -0.01, spin)
    return plant(giant(['#1f7d3f', '#2f9e4f', '#176b3a', '#4fb04a'][i % 4]), d, size, -0.02, spin)
  })
  return mergeGeometries([ground.index ? ground.toNonIndexed() : ground, ...plants])!
}

// ---- The third planet: fire ----

function volcanoes() {
  const mountain: Part[] = [
    { shape: new THREE.CylinderGeometry(0.42, 1.25, 1.4, 9), colour: '#4a2b33', at: [0, 0.6, 0] }, { shape: new THREE.CylinderGeometry(0.45, 0.6, 0.3, 9), colour: '#6b3a38', at: [0, 1.22, 0] },
  ]
  const spike = (h: number): Part[] => [{ shape: cone, colour: '#3a232c', at: [0, h / 2, 0], size: [0.4, h, 0.4] }, { shape: cone, colour: '#593038', at: [0.45, h * 0.3, 0.1], turn: [0, 1, -0.2], size: [0.28, h * 0.6, 0.28] }]
  return mergeGeometries([...VENTS.map((d) => plant(mountain, d, 0.17, -0.02)), ...spread(34).filter((d) => VENTS.every((o) => o.distanceTo(d) > 0.34)).map((d, i) => plant(spike(1.2 + (i % 3) * 0.5), d, 0.1, -0.02, i))])!
}
const VENTS = [way(48, -18), way(14, 42), way(-8, -36), way(-42, 14), way(20, 130), way(-20, 190), way(40, 215), way(-34, 105)]
const glow = () => mergeGeometries(VENTS.flatMap((d) => [
  plant([{ shape: ball, colour: '#ffb52e', at: [0, 1.36, 0], size: [0.4, 0.14, 0.4] }, { shape: ball, colour: '#ff6a1f', at: [0.55, 0.85, 0.32], turn: [0, -0.5, -1], size: [0.5, 0.05, 0.12] }], d, 0.17, -0.02),
]))!
const rubble = () => {
  const roll = dice(9)
  return sculpt(Array.from({ length: 90 }, (_, i): Part => {
    const a = (i / 90) * Math.PI * 2 + roll() * 0.05, r = 1.48 + roll() * 0.3, size = 0.018 + roll() * 0.035
    return { shape: pebble, colour: ['#8a4a3f', '#5b3540', '#ff8a3c'][i % 7 === 0 ? 2 : i % 2], at: [Math.cos(a) * r, (roll() - 0.5) * 0.06, Math.sin(a) * r], size }
  }))
}

// ---- Shaders ----

const globeVertex = /* glsl */ `
  varying vec3 at, facing, eye;
  void main() {
    at = position;
    vec4 seen = modelViewMatrix * vec4(position, 1.0);
    facing = normalize(normalMatrix * normal);
    eye = normalize(-seen.xyz);
    gl_Position = projectionMatrix * seen;
  }`
const noise = /* glsl */ `
  float hash(vec3 p) { return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
  float noise(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }`
const seaFragment = /* glsl */ `
  varying vec3 at, facing, eye;
  uniform float time;
  uniform vec3 isles[17];
  ${noise}
  void main() {
    vec3 d = normalize(at);
    float shore = 9.0;
    for (int i = 0; i < 17; i++) shore = min(shore, distance(d, isles[i]) - .265 - (noise(d * 9.0) - .5) * .05);
    vec3 c = mix(vec3(.50,.94,.88), vec3(.10,.66,.82), smoothstep(0.0, .13, shore));
    c = mix(c, vec3(.05,.44,.74), smoothstep(.08, .5, shore));
    float a = noise(d * 7.0 + time * .12), b = noise(d * 11.0 - time * .1 + a);
    c += smoothstep(.06, 0.0, abs(b - .5)) * .12;
    c = mix(c, vec3(1.0), smoothstep(.02, .006, abs(shore - .018 - .008 * sin(time * 1.2))) * .8);
    float light = .62 + .5 * max(dot(facing, normalize(vec3(-.5, .65, .6))), 0.0);
    float shine = pow(max(dot(reflect(-normalize(vec3(-.5, .65, .6)), facing), eye), 0.0), 26.0);
    gl_FragColor = vec4(c * light + shine * .4 + vec3(.35,.8,1.0) * pow(1.0 - max(dot(facing, eye), 0.0), 3.0) * .5, 1.0);
  }`
const lavaFragment = /* glsl */ `
  varying vec3 at, facing, eye;
  uniform float time, dim;
  ${noise}
  void main() {
    vec3 d = normalize(at), p = d * 3.6, cell = floor(p);
    float first = 9.0, second = 9.0;
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
      vec3 n = cell + vec3(x, y, z);
      float far = distance(p, n + vec3(hash(n), hash(n + 7.1), hash(n + 3.7)));
      if (far < first) { second = first; first = far; } else second = min(second, far);
    }
    float crack = second - first + (noise(d * 14.0) - .5) * .12;
    float beat = .75 + .25 * sin(time * 1.4 + noise(d * 3.0) * 9.0);
    float light = .5 + .6 * max(dot(facing, normalize(vec3(-.5, .65, .6))), 0.0);
    vec3 c = mix(vec3(.23,.12,.15), vec3(.36,.20,.21), noise(d * 6.0)) * light;
    c = mix(c, vec3(.95,.22,.05) * beat, smoothstep(.24, .06, crack));
    c = mix(c, vec3(1.0,.78,.25), smoothstep(.10, .0, crack) * beat);
    gl_FragColor = vec4((c + vec3(1.0,.35,.1) * pow(1.0 - max(dot(facing, eye), 0.0), 3.0) * .6) * dim, 1.0);
  }`
const airFragment = /* glsl */ `
  varying vec3 at, facing, eye;
  uniform vec3 colour;
  uniform float dim;
  void main() {
    float edge = max(dot(-facing, eye), 0.0);
    gl_FragColor = vec4(colour, smoothstep(0.0, .62, edge) * .55 * dim);
  }`
const darkVertex = /* glsl */ `
  varying vec3 way;
  void main() { way = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
const darkFragment = /* glsl */ `
  varying vec3 way;
  uniform float time;
  ${noise}
  void main() {
    vec3 d = normalize(way);
    float a = noise(d * 2.6 + 4.0) * .6 + noise(d * 6.0) * .28 + noise(d * 14.0) * .12;
    vec3 c = mix(vec3(.035,.05,.17), vec3(.10,.08,.32), smoothstep(-.4, .5, d.y));
    c += vec3(.42,.16,.52) * smoothstep(.5, .85, a) * .75;
    c += vec3(.05,.38,.48) * smoothstep(.52, .85, noise(d * 3.1 - 8.0) * .7 + noise(d * 9.0) * .3) * .6;
    for (int i = 0; i < 2; i++) {
      float fine = i == 0 ? 70.0 : 130.0;
      vec3 q = d * fine, cell = floor(q);
      float chance = hash(cell + float(i) * 31.0);
      float star = step(i == 0 ? .988 : .984, chance) * smoothstep(.42, .05, length(fract(q) - .5));
      c += star * (.65 + .35 * sin(time * 2.2 + chance * 4000.0)) * mix(vec3(1.0,.9,.72), vec3(.75,.88,1.0), fract(chance * 777.0));
    }
    gl_FragColor = vec4(c, 1.0);
  }`

const SPIN = [0.07, -0.06, 0.055]
const AIR = ['#6fd6ff', '#8dff9a', '#ff7a3c']

function Planet({ index, globe, open }: { index: number; /** Its own place, among the others. */ globe: Globe; open: boolean }) {
  const age = useRef(0)
  const all = useWorld((s) => s.shot === 'space')
  /** Where it is now, on its way from behind the login to its own place. */
  const now = useRef<Globe>(null)
  const spinning = useRef<THREE.Group>(null)
  const embers = useRef<THREE.Group>(null)
  const mist = useRef<THREE.Group>(null)
  const whole = useRef<THREE.Group>(null)
  const camera = useThree((s) => s.camera), size = useThree((s) => s.size)
  const shaking = useWorld((s) => s.knocked === index)
  const things = useMemo(() => (index === 0 ? [archipelago()] : index === 1 ? [jungle()] : [volcanoes(), glow(), rubble()]), [index])
  const materials = useMemo(() => {
    const dim = open ? 1 : 0.62
    const uniforms = { time: { value: 0 }, dim: { value: dim }, colour: { value: new THREE.Color(AIR[index]).convertLinearToSRGB() }, isles: { value: [0, 180].flatMap((side) => PLACES.map(([lat, lon]) => way(lat, lon + side))).concat(UP) } }
    const land = faceted.clone()
    land.color.setScalar(dim)
    return {
      uniforms, land,
      skin: new THREE.ShaderMaterial({ vertexShader: globeVertex, fragmentShader: index === 0 ? seaFragment : lavaFragment, uniforms }),
      air: new THREE.ShaderMaterial({ vertexShader: globeVertex, fragmentShader: airFragment, uniforms, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      hot: new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color().setScalar(open ? 1 : 0.8) }),
      veil: new THREE.MeshLambertMaterial({ color: ['#ffffff', '#b9cbe0', '#cdb3cf'][index], transparent: true, opacity: 0.93 }),
    }
  }, [index, open])
  useEffect(() => () => things.forEach((t) => t.dispose()), [things])
  useEffect(() => () => { for (const m of [materials.land, materials.skin, materials.air, materials.hot, materials.veil]) m.dispose() }, [materials])
  const spot = useMemo(() => new THREE.Vector3(), [])
  // A few white clouds over the open planet, and many around a locked one, so that a child sees only a little of it.
  const puffs = useMemo(() => (open ? [[24, 10], [-12, 85], [10, 160], [-38, 215], [44, 290]] : [[44, -40], [38, 30], [4, -62], [-2, 8], [8, 62], [-36, -34], [-40, 30], [20, 110], [-20, 150], [30, 180], [-10, 215], [25, 255]]), [open])
  useFrame(({ clock }, delta) => {
    const t = still ? 0 : clock.elapsedTime
    materials.uniforms.time.value = t
    const goal = all ? globe : BEHIND[index], n = now.current ??= { ...goal }, step = still ? 1 : 1 - Math.exp(-2.1 * Math.min(delta, 0.05))
    const up = risen[index]
    if (useWorld.getState().shot === 'login' && up < 1) {
      const near = FAR.near + (1 - FAR.near) * up
      Object.assign(n, { x: goal.x * near, y: goal.y * near, z: THREE.MathUtils.lerp(FAR.z, goal.z, up), r: goal.r * Math.min(1, up * 3) })
    } else for (const key of ['x', 'y', 'z', 'r'] as const) n[key] += (goal[key] - n[key]) * step
    if (whole.current) whole.current.visible = n.r > 0.01
    // The islands with the lessons face the child at the start.
    age.current += still ? 0 : Math.min(delta, 0.05)
    if (spinning.current) spinning.current.rotation.y = age.current * SPIN[index] - (index ? 0 : 0.12)
    if (mist.current) mist.current.rotation.y += still ? 0 : Math.min(delta, 0.05) * (open ? 0.1 : 0.16)
    if (whole.current) {
      whole.current.position.z = n.z
      whole.current.scale.setScalar(Math.max(0.001, n.r / globe.r))
      whole.current.position.y = n.y + Math.sin(t * 0.7 + index * 2) * 0.07 * (index ? 1 : 0)
      whole.current.position.x = n.x + (shaking && !still ? Math.sin(t * 42) * 0.06 : 0)
    }
    embers.current?.children.forEach((e, i) => {
      const life = (t * 0.32 + i * 0.137) % 1, d = VENTS[i % VENTS.length]
      e.position.copy(d).multiplyScalar(1.2 + life * 0.5).addScaledVector(UP, life * life * 0.12)
      e.position.x += Math.sin(t * 2 + i) * 0.03
      e.scale.setScalar(0.03 * (1 - life))
    })
    const label = labels.get(`planet-${index}`)
    if (label) stick(label, spot.set(n.x, n.y - n.r * 0.6, n.z + n.r * 0.8), camera, size)
  })
  const press = () => labels.get(`planet-${index}`)?.querySelector('button')?.click()
  return (
    <group
      ref={whole} position={[globe.x, globe.y, globe.z]} onClick={(e) => { e.stopPropagation(); press() }}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = '' }}
    >
      <group scale={globe.r}>
        <group rotation-x={LEAN}>
          <group ref={spinning}>
            {index !== 1 && <mesh material={materials.skin}><sphereGeometry args={[1, 72, 48]} /></mesh>}
            <mesh geometry={things[0]} material={materials.land} />
            {index === 2 && <><mesh geometry={things[1]} material={materials.hot} /><group ref={embers}>{Array.from({ length: 24 }, (_, i) => <mesh key={i} geometry={ball} raycast={() => null}><meshBasicMaterial color={i % 2 ? '#ffb52e' : '#ff6a1f'} /></mesh>)}</group></>}
          </group>
          {index === 2 && <group rotation={[0.12, 0, 0.3]}><mesh geometry={things[2]} material={materials.land} raycast={() => null} /></group>}
          <group ref={mist}>
            {puffs.map(([lat, lon], i) => {
              const d = way(lat, lon)
              return <mesh key={i} geometry={cloud} material={materials.veil} raycast={() => null} position={d.clone().multiplyScalar(open ? 1.3 : 1.2)} quaternion={new THREE.Quaternion().setFromUnitVectors(UP, d)} scale={open ? 0.085 : 0.17 + (i % 3) * 0.03} />
            })}
          </group>
        </group>
        <mesh material={materials.air} scale={1.17} raycast={() => null}><sphereGeometry args={[1, 48, 32]} /></mesh>
      </group>
      <Padlock at={[0, globe.r * 0.18, globe.r * 1.45]} scale={globe.r * 0.36} open={open} shaking={shaking} seen={all} onClick={press} />
    </group>
  )
}

const SMALL = 0.46

/** The spaceship of the class. It fetches the child who has won a planet and flies to the next one. */
function Ship({ all }: { all: Globe[] }) {
  const character = useCharacter((s) => s.character)
  const flight = useWorld((s) => s.flight), docked = useWorld((s) => s.docked)
  const ship = useRef<THREE.Group>(null), walker = useRef<THREE.Group>(null), pilot = useRef<THREE.Group>(null), lamps = useRef<THREE.Mesh>(null), jet = useRef<THREE.Mesh>(null)
  const s = useMemo(() => ({ time: 0, trail: 0, leapt: false, at: new THREE.Vector3(), last: new THREE.Vector3(), seat: new THREE.Vector3() }), [])
  const step = flight?.step
  useEffect(() => { s.time = 0 }, [step, s])
  const to = flight?.to ?? docked!
  const [home, high, end, path] = useMemo(() => {
    const home = top(all[to - 1], 0.34), end = dock(all[to]), high = home.clone().add(new THREE.Vector3(0.7, 2.3, 0.6))
    const far = end.clone().sub(high)
    // A wide swing towards the camera, and then in from the side.
    return [home, high, end, new THREE.CubicBezierCurve3(high, high.clone().add(new THREE.Vector3(-far.x * 0.35, Math.max(2, far.y * 0.4), 5)), end.clone().add(new THREE.Vector3(-3.2, 1.6, 4)), end)]
  }, [all, to])
  useFrame(({ clock }, delta) => {
    const g = ship.current, w = walker.current
    if (!g || !w || !pilot.current) return
    const d = Math.min(delta, 0.05), t = still ? 0 : clock.elapsedTime
    s.time += d
    const boarding = step === 'board' && !still
    const beside = s.at.copy(home).add(s.seat.set(1.35, 0.75, 0.2))
    if (boarding) {
      const come = 1 - (1 - Math.min(1, s.time / FLIGHT.come)) ** 3
      const lift = THREE.MathUtils.smoothstep(s.time, FLIGHT.leap + 0.15, FLIGHT.board)
      g.position.copy(beside).add(s.seat.set(4 * (1 - come), 5 * (1 - come), 2 * (1 - come))).lerp(high, lift)
      g.rotation.set(0, (1 - come) * 5, Math.sin(t * 3) * 0.05)
    } else if (step === 'fly' && !still) {
      const p = THREE.MathUtils.smoothstep(s.time / FLIGHT.fly, 0, 1)
      s.last.copy(g.position)
      path.getPointAt(p, g.position)
      const speed = g.position.x - s.last.x
      g.rotation.set(0.1, THREE.MathUtils.lerp(g.rotation.y, 0, 0.1), THREE.MathUtils.lerp(g.rotation.z, THREE.MathUtils.clamp(-speed * 4, -0.5, 0.5), 0.12))
      s.trail += d
      if (s.trail > 0.05 && p > 0 && p < 0.98) {
        s.trail = 0
        for (const c of ['#7be3ff', '#ffd447']) sparkle(s.seat.copy(g.position).setY(g.position.y - 0.35), c, 4, 0.7)
      }
    } else {
      g.position.copy(end)
      g.position.y += Math.sin(t * 1.3) * 0.12
      g.rotation.set(0.06, Math.sin(t * 0.5) * 0.25, Math.sin(t * 0.9) * 0.07)
    }
    if (lamps.current) lamps.current.rotation.y = t * 1.4
    jet.current?.scale.setScalar(0.9 + Math.sin(t * 20) * 0.1)
    // The child waits on the planet, and leaps on board.
    const leap = THREE.MathUtils.clamp((s.time - FLIGHT.come) / (FLIGHT.leap - FLIGHT.come), 0, 1)
    w.visible = boarding && leap < 1
    pilot.current.visible = !w.visible
    if (!w.visible) return
    w.position.lerpVectors(home, s.seat.copy(g.position).setY(g.position.y + 0.3), leap).y += Math.sin(leap * Math.PI) * 0.7
    if (leap > 0 && !s.leapt) {
      s.leapt = true
      play('leap')
    }
  })
  return (
    <>
      <group ref={ship} scale={0.95} raycast={() => null}>
        <mesh geometry={saucer} material={smooth} />
        <mesh ref={lamps} geometry={lamp} material={bright} />
        <mesh ref={jet} position={[0, -0.46, 0]}><sphereGeometry args={[0.3, 16, 10]} /><meshBasicMaterial color="#7be3ff" transparent opacity={0.7} /></mesh>
        <group ref={pilot}>{character && <Child character={character} waving glad={step === 'arrive' && flight} position={[0, 0.1, 0]} scale={SMALL} />}</group>
        <Glass radius={0.66} />
      </group>
      <group ref={walker} visible={false}>{character && <Child character={character} waving scale={SMALL} />}</group>
    </>
  )
}

/** The first thing a child sees after the login: the three planets of the school year among the stars. */
export default function Space() {
  const tall = useThree((s) => s.size.width < s.size.height * 1.05)
  const all = globes(tall)
  const open = useWorld((s) => s.planets)
  const character = useCharacter((s) => s.character)
  const docked = useWorld((s) => s.docked)
  const alone = useWorld((s) => s.shot === 'space')
  // The two children of the login, until their ship has flown on.
  const [guests, setGuests] = useState(!alone)
  useEffect(() => { if (!alone) setGuests(true) }, [alone])
  const aboard = useWorld((s) => !!s.flight || s.docked !== null)
  const stand = useMemo(() => top(all[0], 0.34), [all])
  const dome = useRef<THREE.Mesh>(null)
  const dark = useMemo(() => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: darkVertex, fragmentShader: darkFragment, uniforms: { time: { value: 0 } } }), [])
  useEffect(() => () => dark.dispose(), [dark])
  useFrame(({ camera, clock }) => {
    dome.current?.position.copy(camera.position)
    dark.uniforms.time.value = still ? 0 : clock.elapsedTime
  })
  return (
    <>
      <mesh ref={dome} material={dark} renderOrder={-1} raycast={() => null}><sphereGeometry args={[240, 48, 24]} /></mesh>
      <hemisphereLight args={['#ffffff', '#7d86c9', 1.9]} />
      <directionalLight color="#fff1d6" position={[-9, 12, 11]} intensity={2.1} />
      {all.map((g, i) => <Planet key={i} index={i} globe={g} open={open[i] ?? false} />)}
      {character && !aboard && !guests && alone && <Child character={character} waving position={stand.toArray()} scale={SMALL} />}
      {guests && <Arrival home={docked === null ? stand : dock(all[docked])} stays={docked !== null} onGone={() => setGuests(false)} />}
      {aboard && alone && !guests && <Ship all={all} />}
    </>
  )
}
