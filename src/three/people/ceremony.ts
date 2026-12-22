/** The clock of the prize-giving, in seconds, shared by everyone on the stage. It is run by `Ceremony.tsx`. */
export const ceremony = { running: false, time: 0 }

export const STEPS = {
  enter: 0.7,
  /** The teacher has arrived and holds out the medal. */
  medal: 2.3,
  medalOn: 3.3,
  /** The trophy appears in front of the child. */
  trophy: 3.9,
  lift: 4.7,
}
/** With `prefers-reduced-motion`, everyone simply stands in the last picture. */
export const LAST_PICTURE = 60
