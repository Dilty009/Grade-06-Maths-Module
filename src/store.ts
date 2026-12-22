import { create } from 'zustand'
import { backend } from './backend'
import { keyOf, mergeAll } from './backend/progress'
import type { Progress, User } from './backend/types'
import { loadCharacter } from './character'
import { readJson, writeJson } from './lib/storage'

const cacheKey = (id: string) => `g6.progress.${id}`
const outboxKey = (id: string) => `g6.outbox.${id}`

interface State {
  user: User | null
  ready: boolean
  progress: Progress[]
  /** Results still waiting to reach the server. */
  waiting: number
  start(): Promise<void>
  enter(user: User): Promise<void>
  leave(): Promise<void>
  record(row: Omit<Progress, 'updatedAt'>): Promise<void>
  sync(): Promise<void>
}

export const useApp = create<State>((set, get) => ({
  user: null,
  ready: false,
  progress: [],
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
        waiting: readJson<Progress[]>(outboxKey(user.id), []).length,
      })
    }
    set({ user })
    void get().sync()
  },

  async leave() {
    await get().sync()
    await backend.logout()
    set({ user: null, progress: [], waiting: 0 })
  },

  // Saved on the device first, so a result is never lost when the connection drops.
  async record(row) {
    const { user, progress } = get()
    if (user?.role !== 'student') return
    const full = { ...row, updatedAt: new Date().toISOString() }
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
    } catch (error) {
      console.warn('Sync will be tried again later', error)
    }
  },
}))
