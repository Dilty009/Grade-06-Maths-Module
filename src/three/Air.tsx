import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { still } from '../lib/motion'
import { orb, sculpt, smooth } from './sculpt'
import { sky, useWorld } from './world'

// These shaders write display colours straight to the screen, so colours here are plain sRGB.
const skyVertex = /* glsl */ `
  varying vec3 way;
  void main() {
    way = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`
const skyFragment = /* glsl */ `
  varying vec3 way;
  uniform float night, time;
  uniform vec3 flash;
  float hash(vec3 p) { return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
  void main() {
    vec3 d = normalize(way);
    float h = max(d.y, 0.0);
    vec3 day = mix(vec3(.84,.96,.97), vec3(.42,.80,.94), smoothstep(0.0, .22, h));
    day = mix(day, vec3(.16,.56,.86), smoothstep(.18, .8, h));
    float sun = max(dot(d, normalize(vec3(-.45, .34, -.82))), 0.0);
    day += vec3(1.0,.86,.5) * (pow(sun, 40.0) * .35 + smoothstep(.9972, .998, sun));
    vec3 dark = mix(vec3(.98,.55,.38), vec3(.30,.27,.50), smoothstep(0.0, .1, h));
    dark = mix(dark, vec3(.05,.10,.27), smoothstep(.06, .34, h));
    dark = mix(dark, vec3(.02,.04,.14), smoothstep(.3, .9, h));
    vec3 cell = floor(d * 90.0);
    float star = step(.9935, hash(cell)) * smoothstep(.5, .1, length(fract(d * 90.0) - .5));
    dark += star * smoothstep(.06, .25, h) * (.55 + .45 * sin(time * 2.0 + hash(cell.zxy) * 40.0));
    gl_FragColor = vec4(mix(day, dark, night) + flash * .16 * (1.0 - h * .5), 1.0);
  }`

const seaVertex = /* glsl */ `
  varying vec3 at;
  void main() {
    vec4 p = modelMatrix * vec4(position, 1.0);
    at = p.xyz;
    gl_Position = projectionMatrix * viewMatrix * p;
  }`
const seaFragment = /* glsl */ `
  varying vec3 at;
  uniform float night, time;
  uniform vec3 flash;
  uniform vec3 shores[13];
  uniform float clear;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.55); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
  }
  void main() {
    float shore = 60.0;
    float wobble = noise(at.xz * .9) * .5;
    for (int i = 0; i < 13; i++) if (shores[i].z > 0.0) shore = min(shore, length(at.xz - shores[i].xy) - shores[i].z - wobble);
    float far = smoothstep(18.0 * clear, 85.0 * clear, length(at - cameraPosition));
    vec3 day = mix(vec3(.52,.93,.86), vec3(.13,.68,.80), smoothstep(0.0, 2.6, shore));
    day = mix(day, vec3(.07,.50,.73), smoothstep(2.0, 12.0, shore));
    vec3 dark = mix(vec3(.12,.34,.46), vec3(.05,.12,.29), smoothstep(0.0, 4.0, shore));
    vec3 c = mix(day, dark, night);
    // Bright threads of light that drift across each other.
    float a = noise(at.xz * 1.1 + vec2(time * .35, time * .2));
    float b = noise(at.xz * 1.7 - vec2(time * .25, time * .3) + a);
    float light = smoothstep(.07, .0, abs(b - .5)) * (1.0 - far);
    c += light * mix(vec3(.16,.17,.15), vec3(.05,.07,.10), night);
    c += flash * (.12 + .5 * light);
    // Two lines of foam that breathe in and out.
    float reach = .32 + .13 * sin(time * 1.1 + wobble * 6.0);
    float foam = smoothstep(.13, .05, abs(shore - reach)) + .5 * smoothstep(.07, .02, abs(shore - reach * 2.3)) + step(shore, .05);
    c = mix(c, mix(vec3(1.0), vec3(.55,.66,.80), night), clamp(foam, 0.0, 1.0) * .85);
    vec3 horizon = mix(vec3(.84,.96,.97), vec3(.62,.38,.40), night);
    gl_FragColor = vec4(mix(c, horizon, far * .9), 1.0);
  }`

export type Shore = { x: number; z: number; radius: number }

export function Sea({ shores }: { shores: Shore[] }) {
  const material = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: seaVertex, fragmentShader: seaFragment,
    uniforms: {
      night: { value: 0 }, time: { value: 0 }, flash: { value: sky.flash },
      clear: { value: 1 },
      shores: { value: Array.from({ length: 13 }, () => new THREE.Vector3()) },
    },
  }), [])
  const uniforms = material.uniforms
  const water = useRef<THREE.Mesh>(null)
  useFrame(({ clock, camera }) => {
    // The sea and the sky go with the camera, so that nobody ever sees where they end.
    water.current?.position.set(camera.position.x, -1.15, camera.position.z)
    uniforms.night.value = sky.night
    uniforms.time.value = still ? 0 : clock.elapsedTime
    uniforms.clear.value = sky.clear
    ;(uniforms.shores.value as THREE.Vector3[]).forEach((shore, i) => shore.set(shores[i]?.x ?? 0, shores[i]?.z ?? 0, shores[i]?.radius ?? 0))
  })
  return (
    <mesh ref={water} material={material} position-y={-1.15} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[520, 520]} />
    </mesh>
  )
}

const cloud = sculpt([
  { shape: orb, colour: '#ffffff', size: [1.3, 0.62, 0.8] },
  { shape: orb, colour: '#ffffff', at: [-1.1, -0.12, 0.1], size: [0.85, 0.42, 0.6] },
  { shape: orb, colour: '#ffffff', at: [1.15, -0.1, 0], size: [0.9, 0.46, 0.65] },
  { shape: orb, colour: '#ffffff', at: [0.3, 0.4, -0.1], size: [0.75, 0.52, 0.6] },
])
const CLOUDS = [[-13, 7, -20, 1.7], [4, 9, -27, 2.3], [15, 6.4, -19, 1.5], [-24, 9.5, -30, 2.4], [25, 9, -31, 2.2], [-3, 5.6, -34, 1.7]]

/** Sky, clouds and the lights, which all turn to night together for a finale. */
export function Sky({ wide, centre, reach }: { wide: boolean; /** What the sun lights, and how far around it shadows fall. */ centre: [number, number]; reach: number }) {
  const material = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, vertexShader: skyVertex, fragmentShader: skyFragment,
    uniforms: { night: { value: 0 }, time: { value: 0 }, flash: { value: sky.flash } },
  }), [])
  const uniforms = material.uniforms
  const clouds = useRef<THREE.Group>(null)
  const above = useRef<THREE.HemisphereLight>(null)
  const sun = useRef<THREE.DirectionalLight>(null)
  const scene = useThree((s) => s.scene)
  const colours = useMemo(() => ({
    fogDay: new THREE.Color('#d6f4f7'), fogNight: new THREE.Color('#4a3f63'),
    aboveDay: new THREE.Color('#ffffff'), aboveNight: new THREE.Color('#8fa8ff'),
    sunDay: new THREE.Color('#fff1d6'), sunNight: new THREE.Color('#a9bcff'),
  }), [])
  const dome = useRef<THREE.Mesh>(null)
  useFrame(({ clock, camera }, delta) => {
    dome.current?.position.copy(camera.position)
    const { finale, dusk, shot } = useWorld.getState()
    const goal = finale === null ? dusk ?? 0 : 1
    sky.night += (goal - sky.night) * (still ? 1 : 1 - Math.exp(-2.4 * Math.min(delta, 0.05)))
    if (Math.abs(goal - sky.night) < 0.002) sky.night = goal
    const n = sky.night
    uniforms.night.value = n
    // From high above all countries the air must be clearer, or they would be lost in haze.
    sky.clear += ((shot === 'world' || shot === 'gala' ? 2.4 : 1) - sky.clear) * (1 - Math.exp(-3 * Math.min(delta, 0.05)))
    const fog = scene.fog as THREE.Fog | null
    if (fog) Object.assign(fog, { near: 34 * sky.clear, far: 95 * sky.clear })
    uniforms.time.value = still ? 0 : clock.elapsedTime
    ;(scene.fog as THREE.Fog | null)?.color.lerpColors(colours.fogDay, colours.fogNight, n)
    if (above.current) {
      above.current.color.lerpColors(colours.aboveDay, colours.aboveNight, n).add(sky.flash)
      above.current.intensity = 2.1 - n * 0.75
    }
    if (sun.current) {
      sun.current.color.lerpColors(colours.sunDay, colours.sunNight, n)
      sun.current.intensity = 2 - n * 1.3
    }
    clouds.current?.children.forEach((c, i) => {
      if (!still) c.position.x = CLOUDS[i][0] + Math.sin(clock.elapsedTime * 0.05 + i) * 3
    })
  })
  const target = useMemo(() => new THREE.Object3D(), [])
  target.position.set(centre[0], 0, centre[1])
  return (
    <>
      <fog attach="fog" args={['#d6f4f7', 34, 95]} />
      <mesh ref={dome} material={material}><sphereGeometry args={[250, 64, 24]} /></mesh>
      <group ref={clouds} visible={!wide}>
        {CLOUDS.map(([x, y, z, size]) => <mesh key={x} geometry={cloud} material={smooth} position={[x, y, z]} scale={size} />)}
      </group>
      <hemisphereLight ref={above} args={['#ffffff', '#b9d79c', 2.1]} />
      <directionalLight
        key={reach} ref={sun} target={target} position={[centre[0] - reach * 0.8, reach * 1.46, centre[1] + reach * 0.8]} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0008} shadow-normalBias={0.02}
        shadow-camera-left={-reach} shadow-camera-right={reach} shadow-camera-top={reach} shadow-camera-bottom={-reach} shadow-camera-far={reach * 4}
      />
      <primitive object={target} />
    </>
  )
}
export { cloud }
