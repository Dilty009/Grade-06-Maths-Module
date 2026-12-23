import { rehearse } from '../backend/local'
import type { Progress } from '../backend/types'
import { writeJson } from '../lib/storage'
import { ACTIVITIES } from '../practicals/catalog'
import { useApp } from '../store'

/** Trial mode only: replaces everything the child has done. */
export function become(userId: string, rows: Progress[]) {
  rehearse(userId, rows)
  writeJson(`g6.progress.${userId}`, rows)
  writeJson(`g6.outbox.${userId}`, [])
  useApp.setState({ progress: rows, waiting: 0 })
}
export const played = (practical: string, part: string, stars = 2): Progress => ({ practical, part, stars, feeling: 0, updatedAt: new Date().toISOString() })
/** Every level of these lessons, as if just finished. What is there already stays. */
export function finishLessons(userId: string, lessons: string[]) {
  const { progress } = useApp.getState()
  const have = new Set(progress.map((p) => `${p.practical}/${p.part}`))
  become(userId, [...progress, ...ACTIVITIES.filter((a) => lessons.includes(a.lesson)).flatMap((a) => a.parts.map((p) => played(a.id, p.id))).filter((p) => !have.has(`${p.practical}/${p.part}`))])
}
