import { readJson, writeJson } from './lib/storage'

/** The language a child learns maths in. */
export type Medium = 'si' | 'en'
const KEY = 'g6.medium'

// Links in emails are for teachers, whose page is in Sinhala.
const fromEmail = typeof location !== 'undefined' && /access_token|error/.test(location.hash)

// The teacher's page is in Sinhala, whatever the children on this device have chosen.
const TEACHER = 'g6.teacher'
const forTeacher = () => {
  try {
    return sessionStorage.getItem(TEACHER) === '1'
  } catch {
    return false
  }
}

/** Fixed while the app is open: every text is worked out once, so changing the medium loads the app again. */
export const medium: Medium = !fromEmail && !forTeacher() && readJson<Medium>(KEY, 'si') === 'en' ? 'en' : 'si'
export const EN = medium === 'en'

/**
 * The Sinhala or the English version of a text, a page number or an example. The English one follows the English
 * medium textbook, which is not a word for word translation, so both are written out where they are used.
 */
export const L = <T,>(si: T, en: T): T => (EN ? en : si)

/** Loads the app again in Sinhala for a teacher, and in the children's medium once the teacher has left. True if it is about to. */
export function suitTeacher(teacher: boolean): boolean {
  if (teacher ? !EN : !forTeacher()) return false
  try {
    if (teacher) sessionStorage.setItem(TEACHER, '1')
    else sessionStorage.removeItem(TEACHER)
  } catch {
    return false
  }
  location.reload()
  return true
}

/** The choice stays on this device. Results are the same in both mediums. */
export function changeMedium(to: Medium) {
  if (to === medium) return
  writeJson(KEY, to)
  location.reload()
}

/** "an acute angle", "a right angle". */
export const an = (name: string) => `${/^[aeiou]/.test(name) ? 'an' : 'a'} ${name}`

/** English only: "hour" for "hours". */
export const one = (unit: string) => unit.replace(/oes$/, 'o').replace(/s$/, '')
/** English only: "1 hour", "2 hours". */
export const count = (n: number, unit: string) => `${n} ${n === 1 ? one(unit) : unit}`

/** In the third module, up to its last chapter, the English textbook runs one page ahead of the Sinhala one. */
export const pageBefore = (page: string) => L(page, page.replace(/\d+/g, (n) => String(Number(n) - 1)))
