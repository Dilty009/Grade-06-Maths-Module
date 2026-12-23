/*
 * What the phone does in the hand. This is the only place that talks to the phone's motor, so that a version of the
 * app for a store can use the phone's own haptics here. Call it through `feel` in `sound.ts`, which knows the switch.
 *
 * Browsers on Android vibrate, after the first touch. Safari on the iPhone does not, and there nothing happens.
 */

/** Milliseconds of shaking and resting, in turn. A browser cannot set the strength, only the length. */
const FEELINGS = {
  /** A piece is picked up from the table, and put down. */
  lift: [12],
  place: [20],
  /** A small find, and a right answer. */
  found: [20, 45, 25],
  right: [30, 50, 65],
  /** One soft bump. It tells, and does not punish. */
  wrong: [40],
  unlock: [70, 45, 110],
  stamp: [90],
  medal: [40, 60, 90],
  trophy: [35, 55, 35, 55, 35, 55, 170],
  chest: [25, 40, 25, 40, 25, 40, 25, 40, 200],
}
export type Feeling = keyof typeof FEELINGS
export const isFeeling = (name: string): name is Feeling => name in FEELINGS

/** Computers have the function too, but nothing in them moves. */
export const canVibrate = () => typeof navigator.vibrate === 'function' && matchMedia('(pointer: coarse)').matches

/** A new feeling takes the place of one that is still going on. */
export const vibrate = (feeling: Feeling) => void navigator.vibrate?.(FEELINGS[feeling])
export const stopVibrating = () => void navigator.vibrate?.(0)
