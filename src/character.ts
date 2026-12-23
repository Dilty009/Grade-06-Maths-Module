import { create } from 'zustand'
import type { Backend, SavedCharacter } from './backend/types'
import { readJson, writeJson } from './lib/storage'
import { owned, type Character } from './wardrobe'

export type { Character }
const key = (userId: string) => `g6.character.${userId}`
const mailKey = (userId: string) => `g6.character-mail.${userId}`
const toldKey = (userId: string) => `g6.prizes.${userId}`

/**
 * Chosen by the child. It is a game figure, not a record of who the child is. It is kept on this device and in the
 * child's own account, where only the child can read it: it is never shown to the teacher.
 */
export const useCharacter = create<{
  character: Character | null
  /** Asking the account for the figure, on a device that has none yet. */
  looking: boolean
}>(() => ({ character: null, looking: false }))

/** How the figure on this device stands to the one in the account. */
interface Mail {
  /** When the figure in the account was last changed, as far as this device knows. Missing until the account has answered once. */
  seen?: string
  /** When the figure here was changed, while that has not reached the account. */
  waiting?: string
}
const readMail = (userId: string) => readJson<Mail>(mailKey(userId), {})
const at = (time: string) => new Date(time).getTime()
const START = new Date(0).toISOString()

/**
 * The time of a change. It is always after the figure it was made on, even if the clock of this device is slow.
 * A device that does not know what is in the account yet, such as one from before figures were saved there, cannot tell
 * what is newer. Its figure counts as very old, and of two such figures the one with more things chosen is the later.
 */
const stamp = (character: Character, seen?: string) =>
  new Date(seen === undefined ? Object.keys(character).length : Math.max(Date.now(), at(seen) + 1)).toISOString()
/** The account keeps the newest. Same rule as save_character in the database. */
export const newest = (kept: SavedCharacter | undefined, sent: SavedCharacter) => (kept && at(kept.changedAt) >= at(sent.changedAt) ? kept : sent)

const same = (a: Character | null, b: Character | null) => {
  const flat = (c: Character | null) => JSON.stringify(c && Object.entries(c).sort(([x], [y]) => (x < y ? -1 : 1)))
  return flat(a) === flat(b)
}

export function loadCharacter(userId: string) {
  const character = readJson<Character | null>(key(userId), null)
  // Made before figures were saved in the account.
  const mail = readMail(userId)
  if (character && mail.seen === undefined && !mail.waiting) writeJson(mailKey(userId), { waiting: stamp(character) })
  useCharacter.setState({ character, looking: false })
}
export function saveCharacter(userId: string, character: Character) {
  const { seen } = readMail(userId)
  writeJson(key(userId), character)
  writeJson(mailKey(userId), { seen, waiting: stamp(character, seen) })
  useCharacter.setState({ character })
}
/** A change that the account does not have yet. */
export const isWaiting = (userId: string) => !!readMail(userId).waiting

/**
 * Brings the figure on this device and the one in the account together: sends a change, or takes over a newer figure.
 * `stars` and `finished` are what the child has won. A figure from the account wears nothing beyond that.
 */
export async function syncCharacter(userId: string, server: Pick<Backend, 'myCharacter' | 'saveCharacter'>, stars: number, finished: string[], isHere: () => boolean) {
  const sent = readJson<Character | null>(key(userId), null)
  const { waiting } = readMail(userId)
  const kept = sent && waiting ? await server.saveCharacter(userId, { look: sent, changedAt: waiting }) : await server.myCharacter(userId)
  // The child may have gone on dressing while the request was on its way.
  const local = readJson<Character | null>(key(userId), null)
  const edited = !same(local, sent)
  const seen = kept?.changedAt ?? START
  if (local && edited && (!kept || same(kept.look, sent) || at(readMail(userId).waiting ?? START) > at(seen))) {
    return writeJson(mailKey(userId), { seen, waiting: stamp(local, seen) })
  }
  writeJson(mailKey(userId), { seen })
  if (!kept || same(kept.look, local)) return
  const look = owned(kept.look, stars, finished)
  if (same(look, local)) return
  writeJson(key(userId), look)
  // Nothing in the wardrobe is news to a child who has dressed on another device.
  if (!local) saveTold(userId, { told: stars, seen: stars })
  if (isHere()) useCharacter.setState({ character: look })
}

/** The number of stars up to which the child has been told about new clothes, and up to which they have looked at them. */
interface Told { told: number; seen: number }
export const readTold = (userId: string) => readJson<Told>(toldKey(userId), { told: 0, seen: 0 })
export const saveTold = (userId: string, change: Partial<Told>) => writeJson(toldKey(userId), { ...readTold(userId), ...change })
