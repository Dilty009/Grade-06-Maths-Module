import { create } from 'zustand'
import { readJson, writeJson } from './lib/storage'
import type { Character } from './wardrobe'

export type { Character }
const key = (userId: string) => `g6.character.${userId}`
const toldKey = (userId: string) => `g6.prizes.${userId}`

/**
 * Chosen by the child, and kept on this device only. It is a game figure, not a record of who the child is,
 * so it is never sent to the teacher or the server.
 */
export const useCharacter = create<{ character: Character | null }>(() => ({ character: null }))

export const loadCharacter = (userId: string) => useCharacter.setState({ character: readJson<Character | null>(key(userId), null) })
export function saveCharacter(userId: string, character: Character) {
  writeJson(key(userId), character)
  useCharacter.setState({ character })
}

/** The number of stars up to which the child has been told about new clothes, and up to which they have looked at them. */
interface Told { told: number; seen: number }
export const readTold = (userId: string) => readJson<Told>(toldKey(userId), { told: 0, seen: 0 })
export const saveTold = (userId: string, change: Partial<Told>) => writeJson(toldKey(userId), { ...readTold(userId), ...change })
