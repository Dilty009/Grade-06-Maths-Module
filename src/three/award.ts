/** The clock of the moment when the turtle gives the child the golden shell. Moved by `Award.tsx`, read by the turtle and the screen. */
export const award = { running: false, time: 0 }

/** In seconds from the start. The first one is for the clouds to part. */
export const GIVING = {
  /** The nine cells flash one after the other. */
  cells: 1.4, each: 0.2,
  /** The green shell of the turtle turns to gold. */
  gold: 3.5,
  /** A small golden shell comes out of it and flies over to the child. */
  rise: 4.5, worn: 6.5,
  /** The child turns round to show it. */
  show: 7.3, end: 9.9,
}
