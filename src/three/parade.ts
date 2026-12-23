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
  /** From the turtle to the podium: where the child looks before the leap. */
  ahead: 0,
  eye: new THREE.Vector3(0, 9, 14), look: new THREE.Vector3(),
  /** How closely the camera follows. */
  pace: 4,
  /** Seconds between two rockets. With 0 there are none. */
  fire: 0,
}

/** In seconds from the start. */
export const ACTS = {
  /** The camera leaves the side of the turtle for the square in front of the palace. */
  arrive: 18.4,
  /** The turtle comes to rest beside the square of the palace. */
  stage: 20.6,
  /** The child turns a somersault from the shell to the edge of the square, and hops from there to the podium. */
  leap: 22, shore: 22.95, up: 23.25, podium: 23.95,
  /** Stars come together and write the name of the child. */
  name: 25.2,
  written: 28.2,
  /** The teacher comes out of the palace with the crown. */
  teacher: 28.5,
  lift: 31,
  crowned: 32.4,
  end: 36,
}
export type Act = 'parade' | 'stage' | 'end'
export const actAt = (time: number): Act => (time < ACTS.stage ? 'parade' : time < ACTS.end ? 'stage' : 'end')
