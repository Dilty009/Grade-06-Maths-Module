import { readJson, removeKey, writeJson } from '../lib/storage'
import { newest } from '../character'
import { mergeAll } from './progress'
import { SAMPLE_NAMES, sampleName, sampleProgress } from './sample'
import { BackendError, type Backend, type ClassRoom, type Opening, type Progress, type SavedCharacter, type Student, type User } from './types'

// Trial mode: one sample class kept on this device. Not for real children's data.
export const TRIAL_LOGIN = { classCode: 'TRY234', number: 1, pin: '123456' }

interface Db {
  classes: ClassRoom[]
  students: (Student & { classId: string; pin: string })[]
  progress: Record<string, Progress[]>
  openings?: (Opening & { classId: string })[]
  characters?: Record<string, SavedCharacter>
  /** The sample children are in: the number of the set they come from. */
  sampled?: true | number
}
const DB_KEY = 'g6.trial'
const SESSION_KEY = 'g6.trial.session'
const TEACHER: User = { role: 'teacher', id: 'trial-teacher' }

const seed: Db = {
  classes: [{ id: 'c1', name: '6 A', code: TRIAL_LOGIN.classCode }],
  students: [],
  progress: {},
}
/** Counted up when the made-up results change, so that devices that tried the app before get the new ones. */
const SET = 2
function load(): Db {
  const db = readJson<Db>(DB_KEY, seed)
  if (db.sampled === SET) return db
  // Fills the sample class once, also where an earlier version left it with fewer children or older results.
  SAMPLE_NAMES.forEach((name, i) => {
    const id = `s${i + 1}`
    if (!db.students.some((s) => s.id === id)) db.students.push({ id, classId: 'c1', number: i + 1, name, pin: TRIAL_LOGIN.pin })
    // The first child is the visitor, whose own results stay.
    if (i > 0 || !db.progress[id]?.length) db.progress[id] = sampleProgress(i, new Date())
  })
  db.sampled = SET
  save(db)
  return db
}
const save = (db: Db) => writeJson(DB_KEY, db)

const digits = '0123456789'
const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const pick = (from: string, length: number) =>
  Array.from(crypto.getRandomValues(new Uint32Array(length)), (n) => from[n % from.length]).join('')

/** Trial mode only: replaces everything the visiting child has done, to look at a later part of the map. */
export function rehearse(studentId: string, progress: Progress[]) {
  const db = load()
  db.progress[studentId] = progress
  save(db)
}

export const localBackend: Backend = {
  trial: true,
  async restore() {
    const user = readJson<User | null>(SESSION_KEY, null)
    return user?.role === 'student' ? { ...user, name: sampleName(user.name) } : user
  },
  async loginStudent(classCode, number, pin) {
    const db = load()
    const room = db.classes.find((c) => c.code === classCode)
    const found = db.students.find((s) => s.classId === room?.id && s.number === number && s.pin === pin)
    if (!room || !found) throw new BackendError('bad-login')
    const user: User = { role: 'student', id: found.id, name: found.name, number, classCode }
    writeJson(SESSION_KEY, user)
    return (await this.restore())!
  },
  async loginTeacher() {
    writeJson(SESSION_KEY, TEACHER)
    return TEACHER
  },
  async signUpTeacher() {
    return this.loginTeacher('', '')
  },
  // Trial mode has no passwords.
  arrival: null,
  async resendConfirmation() {},
  async sendReset() {},
  async setPassword() {},
  async logout() {
    removeKey(SESSION_KEY)
  },
  async myProgress() {
    const user = readJson<User | null>(SESSION_KEY, null)
    return user ? (load().progress[user.id] ?? []) : []
  },
  async saveProgress(rows) {
    const user = readJson<User | null>(SESSION_KEY, null)
    if (!user) return
    const db = load()
    db.progress[user.id] = mergeAll(db.progress[user.id] ?? [], rows)
    save(db)
  },
  async myOpenings() {
    const user = readJson<User | null>(SESSION_KEY, null)
    const db = load()
    const classId = db.students.find((s) => s.id === user?.id)?.classId
    return (db.openings ?? []).filter((o) => o.classId === classId && (!o.studentId || o.studentId === user?.id)).map((o) => o.country)
  },
  async myCharacter(childId) {
    return load().characters?.[childId] ?? null
  },
  async saveCharacter(childId, saved) {
    const db = load()
    const kept = newest(db.characters?.[childId], saved)
    db.characters = { ...db.characters, [childId]: kept }
    save(db)
    return kept
  },
  async openings(classId) {
    return (load().openings ?? []).filter((o) => o.classId === classId)
  },
  async setOpening(classId, { studentId, country }, open) {
    const db = load()
    db.openings = (db.openings ?? []).filter((o) => !(o.classId === classId && o.studentId === studentId && o.country === country))
    if (open) db.openings.push({ classId, studentId, country })
    save(db)
  },
  async classes() {
    return load().classes
  },
  async createClass(name) {
    const db = load()
    const room = { id: crypto.randomUUID(), name, code: pick(letters, 6) }
    db.classes.push(room)
    save(db)
    return room
  },
  async students(classId) {
    return load().students.filter((s) => s.classId === classId).sort((a, b) => a.number - b.number).map(({ id, number, name }) => ({ id, number, name: sampleName(name) }))
  },
  async addStudents(classId, names) {
    const db = load()
    let number = Math.max(0, ...db.students.filter((s) => s.classId === classId).map((s) => s.number))
    const added = names.map((name) => ({ id: crypto.randomUUID(), classId, number: ++number, name, pin: pick(digits, 6) }))
    db.students.push(...added)
    save(db)
    return added.map(({ number, name, pin }) => ({ number, name, pin }))
  },
  async resetPin(studentId) {
    const db = load()
    const student = db.students.find((s) => s.id === studentId)
    if (!student) throw new BackendError('failed')
    student.pin = pick(digits, 6)
    save(db)
    return student.pin
  },
  async removeStudent(studentId) {
    const db = load()
    db.students = db.students.filter((s) => s.id !== studentId)
    delete db.progress[studentId]
    delete db.characters?.[studentId]
    save(db)
  },
  async classProgress(classId) {
    const db = load()
    return Object.fromEntries(
      db.students.filter((s) => s.classId === classId).map((s) => [s.id, db.progress[s.id] ?? []]),
    )
  },
}
