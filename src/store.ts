import { create } from 'zustand'
import { backend } from './backend'
import { keyOf, mergeAll } from './backend/progress'
import type { Progress, User } from './backend/types'
import { onMoment } from './fx/bus'
import { loadCharacter } from './character'
import { readJson, writeJson } from './lib/storage'

const cacheKey = (id: string) => `g6.progress.${id}`
const openingsKey = (id: string) => `g6.openings.${id}`
const outboxKey = (id: string) => `g6.outbox.${id}`

// Mistakes since the level was opened. Every practical tells of a mistake through `oops()`.
let slips = 0
onMoment((moment) => {
  if (moment.kind === 'oops') slips++
})
/** A level that was left halfway does not add its mistakes to the next one. */
export const forgetSlips = () => { slips = 0 }

interface State {
  user: User | null
  ready: boolean
  progress: Progress[]
  /** Countries the teacher opened for this child. */
  openings: number[]
  /** Results still waiting to reach the server. */
  waiting: number
  start(): Promise<void>
  enter(user: User): Promise<void>
  leave(): Promise<void>
  /** Saves a finished level, with the mistakes made in it. */
  record(row: Omit<Progress, 'updatedAt' | 'mistakes'>): Promise<void>
  sync(): Promise<void>
}

export const useApp = create<State>((set, get) => ({
  user: null,
  ready: false,
  progress: [],
  openings: [],
  waiting: 0,

  async start() {
    addEventListener('online', () => void get().sync())
    try {
      const user = await backend.restore()
      if (user) await get().enter(user)
    } catch (error) {
      console.error(error)
    }
    set({ ready: true })
  },

  async enter(user) {
    if (user.role === 'student') {
      loadCharacter(user.id)
      set({
        progress: readJson<Progress[]>(cacheKey(user.id), []),
        openings: readJson<number[]>(openingsKey(user.id), []),
        waiting: readJson<Progress[]>(outboxKey(user.id), []).length,
      })
    }
    set({ user })
    void get().sync()
  },

  async leave() {
    await get().sync()
    await backend.logout()
    set({ user: null, progress: [], openings: [], waiting: 0 })
  },

  // Saved on the device first, so a result is never lost when the connection drops.
  async record(row) {
    const { user, progress } = get()
    if (user?.role !== 'student') return
    const before = progress.find((p) => keyOf(p) === keyOf(row))?.mistakes ?? 0
    const full = { ...row, mistakes: before + slips, updatedAt: new Date().toISOString() }
    forgetSlips()
    const next = mergeAll(progress, [full])
    const outbox = mergeAll(readJson<Progress[]>(outboxKey(user.id), []), [full])
    writeJson(cacheKey(user.id), next)
    writeJson(outboxKey(user.id), outbox)
    set({ progress: next, waiting: outbox.length })
    await get().sync()
  },

  async sync() {
    const { user } = get()
    if (user?.role !== 'student' || (!backend.trial && !navigator.onLine)) return
    try {
      const sent = readJson<Progress[]>(outboxKey(user.id), [])
      if (sent.length) {
        await backend.saveProgress(sent)
        // Keep anything recorded while the request was on its way.
        const sentAt = new Map(sent.map((p) => [keyOf(p), p.updatedAt]))
        const left = readJson<Progress[]>(outboxKey(user.id), []).filter((p) => sentAt.get(keyOf(p)) !== p.updatedAt)
        writeJson(outboxKey(user.id), left)
        if (get().user?.id === user.id) set({ waiting: left.length })
      }
      const remote = await backend.myProgress()
      if (get().user?.id !== user.id) return
      const merged = mergeAll(get().progress, remote)
      writeJson(cacheKey(user.id), merged)
      set({ progress: merged })
      const openings = await backend.myOpenings()
      if (get().user?.id !== user.id) return
      writeJson(openingsKey(user.id), openings)
      if (openings.join() !== get().openings.join()) set({ openings })
    } catch (error) {
      console.warn('Sync will be tried again later', error)
    }
  },
}))
