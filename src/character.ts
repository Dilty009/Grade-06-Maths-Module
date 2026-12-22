import { create } from 'zustand'
import { readJson, removeKey, writeJson } from './lib/storage'

/** The child's own figure in the 3D world. More choices, such as hair and clothes, can be added here later. */
export interface Character {
  body: 'girl' | 'boy'
}
const key = (userId: string) => `g6.character.${userId}`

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
export function forgetCharacter(userId: string) {
  removeKey(key(userId))
  useCharacter.setState({ character: null })
}
