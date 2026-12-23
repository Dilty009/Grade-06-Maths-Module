import { rehearse } from '../backend/local'
import type { Progress } from '../backend/types'
import { writeJson } from '../lib/storage'
import { COUNTRIES } from '../countries'
import { GRAND } from '../grand'
import { readJourney, saveJourney } from '../journey'
import { ACTIVITIES, LESSONS, PLACE_VALUE_DIGITS } from '../practicals/catalog'
import { useApp } from '../store'
import { giftId, LAST, PUZZLES } from '../turtle/shell'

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
/** Every level of an island but a short one, so that the end of the island can be played. */
export function almostFinish(userId: string, lesson: string) {
  const id = lesson === 'place-value' ? PLACE_VALUE_DIGITS : ACTIVITIES.find((a) => a.lesson === lesson)!.id
  finishLessons(userId, [lesson])
  const { progress } = useApp.getState()
  become(userId, progress.filter((p) => !(p.practical === id && p.part === '1')))
}
/** As if the last island of the last country had just been finished: only its gate is left. All that came before has been seen. */
export function nearlyDone(userId: string) {
  const isles = [...LESSONS.map((l) => l.id), COUNTRIES[0].final, COUNTRIES[1].final]
  saveJourney(userId, { opened: [1, 2, 3], stamps: [1, 2], isles, chests: LESSONS.map((l) => l.id), turtle: true, lights: false, palace: false, crowned: false, flown: [] })
  const { progress } = useApp.getState()
  const finals = COUNTRIES.slice(0, 2).filter((c) => !progress.some((p) => p.practical === c.final)).map((c) => played(c.final, '1'))
  become(userId, [...progress.filter((p) => p.practical !== COUNTRIES[2].final), ...finals])
  finishLessons(userId, LESSONS.map((l) => l.id))
}
/** As if the child had just been crowned: the spaceship comes next. */
export function champion(userId: string) {
  nearlyDone(userId)
  saveJourney(userId, { stamps: [1, 2, 3], lights: true, palace: true, crowned: true })
  become(userId, [...useApp.getState().progress, played(COUNTRIES[2].final, '1'), played(GRAND, '1')])
}
/** As if every puzzle of the turtle and its last secret had just been solved. Only its last gift is left. */
export function gildTurtle(userId: string) {
  saveJourney(userId, { turtle: true, golden: false, cells: PUZZLES.map((p) => p.number), chests: [...readJourney(userId).chests.filter((c) => !c.startsWith('shell-')), giftId(3), giftId(6)] })
  const { progress } = useApp.getState()
  const rest = progress.filter((p) => p.practical !== LAST && !PUZZLES.some((z) => z.id === p.practical))
  become(userId, [...rest, ...PUZZLES.flatMap((z) => z.parts.map((part) => played(z.id, part.id, 1))), played(LAST, '1', 1)])
}
