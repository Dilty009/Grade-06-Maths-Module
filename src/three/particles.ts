import * as THREE from 'three'

const vertexShader = /* glsl */ `
  attribute float size;
  attribute vec4 tint;
  varying vec4 vTint;
  uniform float scale;
  void main() {
    vTint = tint;
    vec4 seen = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * seen;
    gl_PointSize = size * scale / -seen.z;
  }`
const fragmentShader = /* glsl */ `
  varying vec4 vTint;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float glow = smoothstep(1.0, 0.0, d);
    float core = smoothstep(0.45, 0.1, d);
    gl_FragColor = vec4(mix(vTint.rgb, vec3(1.0), core * 0.22), vTint.a * max(glow * glow, core));
    if (gl_FragColor.a < 0.01) discard;
  }`

export interface Spark {
  at: THREE.Vector3
  speed: THREE.Vector3
  colour: THREE.Color
  size: number
  life: number
  gravity?: number
  drag?: number
}

/** A fixed pool of glowing points. When it is full, new sparks replace the oldest. */
export class Sparks {
  readonly points: THREE.Points
  private next = 0
  private alive = 0
  private readonly age: Float32Array
  private readonly life: Float32Array
  private readonly speed: Float32Array
  private readonly pull: Float32Array
  private readonly position: THREE.BufferAttribute
  private readonly tint: THREE.BufferAttribute
  private readonly size: THREE.BufferAttribute
  readonly material: THREE.ShaderMaterial

  constructor(private readonly count: number) {
    this.age = new Float32Array(count).fill(1)
    this.life = new Float32Array(count).fill(0.001)
    this.speed = new Float32Array(count * 3)
    this.pull = new Float32Array(count * 2)
    const attribute = (items: number) =>
      new THREE.BufferAttribute(new Float32Array(count * items), items).setUsage(THREE.DynamicDrawUsage)
    this.position = attribute(3)
    this.tint = attribute(4)
    this.size = attribute(1)
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', this.position)
    geometry.setAttribute('tint', this.tint)
    geometry.setAttribute('size', this.size)
    this.material = new THREE.ShaderMaterial({
      vertexShader, fragmentShader, uniforms: { scale: { value: 600 } },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    })
    this.points = new THREE.Points(geometry, this.material)
    this.points.frustumCulled = false
    this.points.visible = false
  }

  add({ at, speed, colour, size, life, gravity = 3, drag = 1 }: Spark) {
    const i = this.next
    this.next = (i + 1) % this.count
    this.age[i] = 0
    this.life[i] = life
    this.position.setXYZ(i, at.x, at.y, at.z)
    speed.toArray(this.speed, i * 3)
    this.pull[i * 2] = gravity
    this.pull[i * 2 + 1] = drag
    // Colours go to the screen as they are, so keep them in display space.
    const shown = colour.clone().convertLinearToSRGB()
    this.tint.setXYZW(i, shown.r, shown.g, shown.b, 1)
    this.size.setX(i, size)
    this.alive = Math.max(this.alive, life)
  }

  update(delta: number) {
    this.alive -= delta
    this.points.visible = this.alive > 0
    if (!this.points.visible) return
    const { age, life, speed, pull } = this
    for (let i = 0; i < this.count; i++) {
      if (age[i] >= life[i]) {
        this.tint.setW(i, 0)
        continue
      }
      age[i] += delta
      const slow = Math.exp(-pull[i * 2 + 1] * delta)
      const o = i * 3
      speed[o] *= slow
      speed[o + 1] = speed[o + 1] * slow - pull[i * 2] * delta
      speed[o + 2] *= slow
      this.position.setXYZ(
        i, this.position.getX(i) + speed[o] * delta, this.position.getY(i) + speed[o + 1] * delta,
        this.position.getZ(i) + speed[o + 2] * delta,
      )
      const left = Math.max(0, 1 - age[i] / life[i])
      this.tint.setW(i, Math.min(1, left * 2) * (left < 0.4 ? 0.55 + 0.45 * Math.sin(age[i] * 40 + i) : 1))
    }
    this.position.needsUpdate = this.tint.needsUpdate = this.size.needsUpdate = true
  }

  dispose() {
    this.points.geometry.dispose()
    this.material.dispose()
  }
}
