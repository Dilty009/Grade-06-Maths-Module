import * as THREE from 'three'
import { marks } from './Crest'
import { ball, sculpt, type Part } from './sculpt'

const PLATE = new THREE.CylinderGeometry(1, 1, 1, 32)
/** The spaceship of the class, without what is in it. */
export const saucer = sculpt([
  { shape: ball, colour: '#0f6c74', size: [1.25, 0.3, 1.25] }, { shape: ball, colour: '#0d5c63', at: [0, -0.14, 0], size: [0.8, 0.28, 0.8] },
  { shape: new THREE.TorusGeometry(1.2, 0.09, 10, 48), colour: '#ffc12e', turn: [Math.PI / 2, 0, 0] }, { shape: new THREE.TorusGeometry(0.66, 0.07, 10, 40), colour: '#ffc12e', at: [0, 0.24, 0], turn: [Math.PI / 2, 0, 0] },
  // The mark of the class, on a plate in front of the ring.
  { shape: PLATE, colour: '#ffc12e', at: [0, -0.02, 1.31], turn: [Math.PI / 2, 0, 0], size: [0.45, 0.05, 0.45] }, { shape: PLATE, colour: '#fffaf0', at: [0, -0.02, 1.34], turn: [Math.PI / 2, 0, 0], size: [0.38, 0.05, 0.38] },
  ...marks('#0d5c63', 0.5, [0, -0.02, 0]).slice(0, 1).map((m): Part => ({ ...m, at: [0, -0.02, 1.37] })),
])
export const lamp = sculpt(Array.from({ length: 10 }, (_, i): Part => ({ shape: ball, colour: ['#ff5a4f', '#ffe27a', '#5de08a'][i % 3], at: [Math.sin((i + 0.5) * 0.628) * 1.02, 0.13, Math.cos((i + 0.5) * 0.628) * 1.02], size: 0.085 })))
export const bright = new THREE.MeshBasicMaterial({ vertexColors: true })

/** The glass dome over the seats. */
export const Glass = ({ radius }: { radius: number }) => (
  <mesh position={[0, 0.24, 0]} scale={[radius, 1.02, radius]} renderOrder={2} raycast={() => null}>
    <sphereGeometry args={[1, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshBasicMaterial color="#bdf0ff" transparent opacity={0.2} depthWrite={false} />
  </mesh>
)
