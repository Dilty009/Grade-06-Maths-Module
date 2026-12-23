import { create } from 'zustand'
import { backend } from './backend'
import { keyOf, mergeAll } from './backend/progress'
import type { Progress, User } from './backend/types'
import { onMoment } from './fx/bus'
import { isWaiting, loadCharacter, syncCharacter, useCharacter } from './character'
import { readJson, writeJson } from './lib/storage'
import { starsOf, treasuresWon } from './turtle/shell'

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

// One at a time, so that an earlier answer never replaces a later figure.
let queue = Promise.resolve()
/** Brings the child's figure here and in the account together. */
function carryCharacter() {
  queue = queue.then(async () => {
    const { user, progress } = useApp.getState()
    if (user?.role !== 'student' || (!backend.trial && !navigator.onLine)) return
    try {
      await syncCharacter(user.id, backend, starsOf(progress), treasuresWon(progress), () => useApp.getState().user?.id === user.id)
    } catch (error) {
      console.warn('The character will be sent again later', error)
    }
  })
  return queue
}
// Sent when the child has stopped choosing for a moment, not at every tap.
let pause: ReturnType<typeof setTimeout> | undefined
useCharacter.subscribe(({ character }, before) => {
  const { user } = useApp.getState()
  if (!user || !character || character === before.character || !isWaiting(user.id)) return
  clearTimeout(pause)
  pause = setTimeout(() => void carryCharacter(), 1500)
})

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
    // An app on the home screen can stay open for days while the child uses another device.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) void get().sync() })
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
    // On a new device the figure is on its way. Without an answer the child chooses one, which gives way to the one in the account.
    const looking = user.role === 'student' && !useCharacter.getState().character && (backend.trial || navigator.onLine)
    if (looking) useCharacter.setState({ looking })
    set({ user })
    const synced = get().sync()
    if (!looking) return
    void Promise.race([synced, new Promise((done) => setTimeout(done, 8000))]).then(() => useCharacter.setState({ looking: false }))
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
      await carryCharacter()
      const openings = await backend.myOpenings()
      if (get().user?.id !== user.id) return
      writeJson(openingsKey(user.id), openings)
      if (openings.join() !== get().openings.join()) set({ openings })
    } catch (error) {
      console.warn('Sync will be tried again later', error)
    }
  },
}))
