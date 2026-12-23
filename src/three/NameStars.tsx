import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { write } from './paint'

const vertexShader = /* glsl */ `
  attribute vec3 start;
  attribute vec2 seed;
  uniform float come, time, scale, dot;
  varying float bright;
  varying float warm;
  void main() {
    // Each star sets off at its own moment and arrives in a curve.
    float k = smoothstep(seed.x * .45, seed.x * .45 + .55, come);
    vec3 way = mix(start, position, k);
    float swirl = (1.0 - k) * 2.6;
    way.xy += vec2(sin(swirl * 2.0 + seed.y * 6.3), cos(swirl * 2.0 + seed.y * 6.3) - 1.0) * swirl * .5;
    vec4 seen = modelViewMatrix * vec4(way, 1.0);
    gl_Position = projectionMatrix * seen;
    float twinkle = .78 + .22 * sin(time * (2.0 + seed.y * 3.0) + seed.x * 40.0);
    gl_PointSize = dot * scale * (seed.y > .93 ? 2.3 : 1.0) * mix(1.7, 1.0, k) * twinkle / -seen.z;
    bright = smoothstep(0.0, .12, come) * twinkle;
    warm = seed.y;
  }`
const fragmentShader = /* glsl */ `
  varying float bright;
  varying float warm;
  void main() {
    vec2 p = abs(gl_PointCoord - .5) * 2.0;
    float d = length(p);
    // A round middle with four short rays.
    float light = smoothstep(.55, .1, d) + .5 * smoothstep(1.0, .0, d) + .6 * smoothstep(.16, .0, min(p.x, p.y)) * smoothstep(1.0, .2, d);
    gl_FragColor = vec4(mix(vec3(1.0, .80, .32), vec3(1.0, .98, .88), warm), light * bright);
    if (gl_FragColor.a < .01) discard;
  }`

const HIGH = 200
/** Finds places for stars inside the letters of a name. The text is drawn by the browser, so Sinhala letters join as they should. */
function sample(name: string) {
  const canvas = document.createElement('canvas')
  const g = canvas.getContext('2d', { willReadFrequently: true })!
  g.font = '700 130px "Gemunu Libre", "Noto Sans Sinhala", "Trebuchet MS", sans-serif'
  const wide = Math.ceil(g.measureText(name).width) + 40
  canvas.width = wide
  canvas.height = HIGH
  g.fillStyle = '#fff'
  write(g, name, wide / 2, HIGH / 2, 130)
  const { data } = g.getImageData(0, 0, wide, HIGH)
  const inside = (x: number, y: number) => data[(Math.round(y) * wide + Math.round(x)) * 4 + 3] > 120
  const gather = (step: number) => {
    const spots: [number, number][] = []
    for (let y = 0; y < HIGH - 1; y += step) for (let x = (y / step) % 2 ? step / 2 : 0; x < wide - 1; x += step) if (inside(x, y)) spots.push([x - wide / 2, HIGH / 2 - y])
    return spots
  }
  let step = 4
  let spots = gather(step)
  while (spots.length > 2200) spots = gather(++step)
  return { spots, wide, step, canvas }
}

/** The name of the child, written in the night sky by stars. `come` goes from 0 to 1 while they gather. */
export default function NameStars({ name, width, height, come, ...place }: { name: string; /** At most this wide and high. */ width: number; height: number; come(): number; position: [number, number, number] }) {
  const size = useThree((s) => s.size)
  const { points, haze, k } = useMemo(() => {
    const { spots, wide, step, canvas } = sample(name)
    const k = 1 / wide
    const geometry = new THREE.BufferGeometry()
    const set = (key: string, items: number, make: (i: number) => number[]) => geometry.setAttribute(key, new THREE.Float32BufferAttribute(spots.flatMap((_, i) => make(i)), items))
    set('position', 3, (i) => [spots[i][0] * k, spots[i][1] * k, 0])
    set('start', 3, () => { const a = Math.random() * Math.PI * 2, r = 0.9 + Math.random() * 1.6; return [Math.cos(a) * r, Math.sin(a) * r * 0.8 + 0.2, (Math.random() - 0.5) * 0.8] })
    set('seed', 2, () => [Math.random(), Math.random()])
    const material = new THREE.ShaderMaterial({
      vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { come: { value: 0 }, time: { value: 0 }, scale: { value: 600 }, dot: { value: step * k * 2.5 } },
    })
    const points = new THREE.Points(geometry, material)
    points.frustumCulled = false
    // A faint light inside the letters, which makes them easy to read.
    const texture = new THREE.CanvasTexture(canvas)
    const haze = new THREE.Mesh(new THREE.PlaneGeometry(1, HIGH * k), new THREE.MeshBasicMaterial({ map: texture, color: '#ffb93a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
    haze.position.z = -0.005
    return { points, haze, k }
  }, [name])
  useEffect(() => () => {
    points.geometry.dispose()
    ;(points.material as THREE.Material).dispose()
    haze.geometry.dispose()
    haze.material.map?.dispose()
    haze.material.dispose()
  }, [points, haze])
  const group = useRef<THREE.Group>(null)
  const scale = Math.min(width, height / (150 * k))
  useFrame(({ clock, viewport }) => {
    const { uniforms } = points.material as THREE.ShaderMaterial
    uniforms.come.value = come()
    uniforms.time.value = clock.elapsedTime
    // The points know nothing of the size of the group.
    uniforms.scale.value = size.height * viewport.dpr * 1.54 * scale
    haze.material.opacity = Math.max(0, come() - 0.75) * 4 * 0.42
    if (group.current) group.current.visible = come() > 0
  })
  return <group {...place} ref={group} scale={scale}><primitive object={points} /><primitive object={haze} /></group>
}
