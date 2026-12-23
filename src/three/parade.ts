import * as THREE from 'three'

/**
 * The clock and the stage directions of the great celebration, moved by `Gala.tsx` every frame and read by the camera,
 * the turtle and the fireworks.
 */
export const gala = {
  running: false,
  time: 0,
  /** Where the turtle is with the child on its shell. */
  x: 0, z: 0, turn: 0,
  eye: new THREE.Vector3(0, 9, 14), look: new THREE.Vector3(),
  /** How closely the camera follows. */
  pace: 4,
  /** Seconds between two rockets. With 0 there are none. */
  fire: 0,
}

/** In seconds from the start. */
export const ACTS = {
  /** The turtle reaches the end of its way, and the camera flies to the palace. */
  stage: 21,
  /** Stars come together and write the name of the child. */
  name: 23,
  /** The teacher comes out of the palace with the crown. */
  teacher: 25.5,
  lift: 28,
  crowned: 29.4,
  end: 33,
}
export type Act = 'parade' | 'stage' | 'end'
export const actAt = (time: number): Act => (time < ACTS.stage ? 'parade' : time < ACTS.end ? 'stage' : 'end')
