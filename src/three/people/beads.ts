import * as THREE from 'three'

/** Beads sewn on cloth. All beads of one piece are a single draw, and their sparkle is worked out on the graphics chip, so phones keep up. */
export interface Bead {
  at: [number, number, number]
  /** The way it looks, away from the cloth. */
  out: [number, number, number]
  colour: string
  size: number
}

const SIDES = 5
/** Each bead is a small cut stone of five faces, so it flashes when the figure moves. */
export function beadwork(beads: Bead[]) {
  const spots = new Float32Array(beads.length * SIDES * 9), normals = new Float32Array(spots.length), colours = new Float32Array(spots.length), sparks = new Float32Array(spots.length / 3)
  const out = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(), at = new THREE.Vector3(), n = new THREE.Vector3(), edge = new THREE.Vector3(), shade = new THREE.Color()
  const corners = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]
  beads.forEach((bead, b) => {
    at.set(...bead.at)
    out.set(...bead.out).normalize()
    side.set(0, 1, 0).cross(out).normalize()
    up.copy(out).cross(side)
    shade.set(bead.colour)
    const spark = Math.random()
    for (let i = 0; i < SIDES; i++) {
      const [a, c] = [i, i + 1].map((k) => (k / SIDES) * Math.PI * 2 + spark * 6)
      corners[0].copy(at).addScaledVector(side, Math.cos(a) * bead.size).addScaledVector(up, Math.sin(a) * bead.size)
      corners[1].copy(at).addScaledVector(side, Math.cos(c) * bead.size).addScaledVector(up, Math.sin(c) * bead.size)
      corners[2].copy(at).addScaledVector(out, bead.size * 0.55)
      n.copy(corners[1]).sub(corners[0]).cross(edge.copy(corners[2]).sub(corners[0])).normalize()
      corners.forEach((corner, k) => {
        const v = (b * SIDES + i) * 3 + k
        corner.toArray(spots, v * 3)
        n.toArray(normals, v * 3)
        shade.toArray(colours, v * 3)
        sparks[v] = spark
      })
    }
  })
  const shape = new THREE.BufferGeometry()
  shape.setAttribute('position', new THREE.BufferAttribute(spots, 3))
  shape.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
  shape.setAttribute('color', new THREE.BufferAttribute(colours, 3))
  shape.setAttribute('spark', new THREE.BufferAttribute(sparks, 1))
  return shape
}

/** Places on the cloth where a star of light flares up now and then. */
export function glints(beads: Bead[]) {
  const shape = new THREE.BufferGeometry()
  shape.setAttribute('position', new THREE.Float32BufferAttribute(beads.flatMap(({ at, out }) => at.map((v, i) => v + out[i] * 0.05)), 3))
  shape.setAttribute('normal', new THREE.Float32BufferAttribute(beads.flatMap((b) => b.out), 3))
  shape.setAttribute('spark', new THREE.Float32BufferAttribute(beads.map(() => Math.random()), 1))
  return shape
}

/** Seconds, and the height of the picture in pixels. Set by the figure that wears the beads. */
export const shine = { time: { value: 0 }, high: { value: 800 } }

export const beadStuff = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: '#ffe9b0' })
beadStuff.onBeforeCompile = (shader) => {
  shader.uniforms.shineTime = shine.time
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float spark;\nvarying float vSpark;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSpark = spark;')
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform float shineTime;\nvarying float vSpark;')
    .replace('#include <emissivemap_fragment>', /* glsl */ `
      // A soft glow of its own, a light that wanders over the stones, and single stones that flash.
      vec3 lamp = normalize(vec3(sin(shineTime * 1.1) * 1.3, .45 + .3 * sin(shineTime * .7), .9));
      float wander = pow(max(dot(normal, lamp), 0.0), 14.0);
      float flash = pow(max(sin(shineTime * (1.4 + fract(vSpark * 7.0) * 2.4) + vSpark * 61.0), 0.0), 22.0);
      totalEmissiveRadiance += vColor.rgb * (.16 + .55 * wander) + vec3(1.0, .88, .58) * (flash * .9 + wander * .18);`)
}

/** Stars of light with four rays. */
export const glintStuff = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time: shine.time, high: shine.high },
  vertexShader: /* glsl */ `
    attribute float spark;
    uniform float time, high;
    varying float bright;
    void main() {
      vec4 seen = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * seen;
      float facing = normalize(normalMatrix * normal).z;
      bright = smoothstep(.1, .5, facing) * pow(max(sin(time * (.9 + spark * 1.1) + spark * 47.0), 0.0), 9.0);
      gl_PointSize = bright < .02 ? 0.0 : (.1 + .16 * fract(spark * 13.0)) * (.5 + .5 * bright) * high * projectionMatrix[1][1] * .5 / -seen.z;
    }`,
  fragmentShader: /* glsl */ `
    varying float bright;
    void main() {
      vec2 p = abs(gl_PointCoord - .5) * 2.0;
      float d = length(p);
      float light = smoothstep(.3, .0, d) + smoothstep(.09, .0, min(p.x, p.y)) * smoothstep(1.0, .05, d);
      gl_FragColor = vec4(1.0, .93, .7, light * bright);
      if (gl_FragColor.a < .01) discard;
    }`,
})
