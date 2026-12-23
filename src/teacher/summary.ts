import type { Progress, Student } from '../backend/types'
import { ACTIVITIES, LESSONS } from '../practicals/catalog'
import { COUNTRIES, type Standing } from '../countries'
import { GRAND, grandOf } from '../grand'
import { PUZZLES, shellOf } from '../turtle/shell'

export type Results = Record<string, Progress[]>
export type Activity = (typeof ACTIVITIES)[number]

const LEVELS = ACTIVITIES.flatMap((activity) => activity.parts.map((part) => ({ activity, part, key: `${activity.id}/${part.id}` })))
const LEVEL = new Map(LEVELS.map((l) => [l.key, l]))
export const levelCount = (lesson?: string) => LEVELS.filter((l) => !lesson || l.activity.lesson === lesson).length

const DAY = 86_400_000
const midnight = (time: Date) => new Date(time.getFullYear(), time.getMonth(), time.getDate()).getTime()
/** Whole calendar days since then, by the clock of this device. */
export const daysSince = (then: string, now: Date) => Math.max(0, Math.round((midnight(now) - midnight(new Date(then))) / DAY))

/** A level the child found hard: one star, many mistakes, or one of the two sad faces. */
export const isHard = (p: Progress) => p.stars <= 1 || (p.mistakes ?? 0) >= 5 || p.feeling === 1 || p.feeling === 2

export interface Spot { title: string; lesson: string; level: string; row: Progress }
const spot = (row: Progress): Spot => {
  const { activity, part } = LEVEL.get(`${row.practical}/${row.part}`)!
  return { title: activity.title, lesson: LESSONS.find((l) => l.id === activity.lesson)!.title, level: part.label, row }
}

/** Everything the page says about one child. Results of levels that no longer exist are left out. */
export function about(student: Student, results: Results, now: Date) {
  const rows = (results[student.id] ?? []).filter((p) => LEVEL.has(`${p.practical}/${p.part}`)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  // The puzzles of the turtle are extra: they show that a child was here, but they never count as progress or as hard.
  const puzzles = (results[student.id] ?? []).filter((p) => PUZZLES.some((q) => q.id === p.practical))
  const finals = (results[student.id] ?? []).filter((p) => p.practical === GRAND || COUNTRIES.some((c) => c.final === p.practical))
  const latest = [...rows, ...puzzles, ...finals].reduce((time, p) => (p.updatedAt > time ? p.updatedAt : time), '')
  const lessons = LESSONS.map((lesson) => {
    const mine = rows.filter((p) => LEVEL.get(`${p.practical}/${p.part}`)!.activity.lesson === lesson.id)
    return { ...lesson, done: mine.length, of: levelCount(lesson.id), stars: mine.reduce((sum, p) => sum + p.stars, 0) }
  })
  return {
    student, rows, lessons, shell: shellOf(puzzles),
    stars: rows.reduce((sum, p) => sum + p.stars, 0),
    done: rows.length,
    medals: [3, 2, 1].map((stars) => rows.filter((p) => p.stars === stars).length),
    away: latest ? daysSince(latest, now) : null,
    hard: rows.filter(isHard).sort((a, b) => a.stars - b.stars || (b.mistakes ?? 0) - (a.mistakes ?? 0)).map(spot),
  }
}
export type About = ReturnType<typeof about>

export type Trouble = { kind: 'stuck'; at: Spot } | { kind: 'away'; days: number } | { kind: 'new' }
const AWAY = 7, LATEST = 5, STUCK = 3

/** Why a child may need the teacher now, the most pressing reason first. */
export function troubleOf(child: About): Trouble | null {
  const hard = child.rows.slice(0, LATEST).filter(isHard)
  if (hard.length >= STUCK) return { kind: 'stuck', at: spot(hard[0]) }
  if (child.away !== null && child.away >= AWAY) return { kind: 'away', days: child.away }
  return child.away !== null ? null : { kind: 'new' }
}

const ORDER = { stuck: 0, away: 1, new: 2 }
/** The children who need help, the stuck ones first and then those away longest. */
export const needingHelp = (children: About[]) =>
  children.flatMap((child) => {
    const trouble = troubleOf(child)
    return trouble ? [{ child, trouble }] : []
  }).sort((a, b) => ORDER[a.trouble.kind] - ORDER[b.trouble.kind] || (b.child.away ?? 0) - (a.child.away ?? 0))

/**
 * Where a child is on the way through the term: the id of a country, `grand` when only the grand challenge is left, `won`
 * after it, or null before the first level. With several countries open it is the one that was played last.
 */
export function journeyOf(standing: Standing[], progress: Progress[]): string | null {
  const { open, won } = grandOf(standing, progress)
  if (won) return 'won'
  if (open) return 'grand'
  const left = standing.filter((s) => s.open && !s.won)
  const latest = (s: Standing) => progress.filter((p) => s.country.lessons.includes(LEVEL.get(`${p.practical}/${p.part}`)?.activity.lesson ?? '')).reduce((time, p) => (p.updatedAt > time ? p.updatedAt : time), '')
  const last = left.map((s) => ({ id: s.country.id, at: latest(s) })).filter((s) => s.at).sort((a, b) => b.at.localeCompare(a.at))[0]
  // A country that has just been opened is the place to be, although nothing is played there yet.
  return last?.id ?? (standing.some((s) => s.won) ? left[0]?.country.id ?? null : null)
}

/** How the class likes the turtle. */
export function turtleOverview(children: About[]) {
  const liked = PUZZLES.map((puzzle, i) => ({ puzzle, players: children.filter((c) => c.shell.cells[i].done.length > 0).length })).sort((a, b) => b.players - a.players)[0]
  return { visitors: children.filter((c) => c.shell.cells.some((cell) => cell.done.length > 0)).length, liked: liked.players ? liked : null }
}

export function classOverview(children: About[]) {
  const share = (done: number, of: number) => (children.length ? Math.round((done / (of * children.length)) * 100) : 0)
  return {
    today: children.filter((c) => c.away === 0).length,
    average: share(children.reduce((sum, c) => sum + c.done, 0), levelCount()),
    lessons: LESSONS.map((lesson, i) => ({
      ...lesson, of: levelCount(lesson.id),
      finished: children.filter((c) => c.lessons[i].done === c.lessons[i].of).length,
      started: children.filter((c) => c.lessons[i].done > 0).length,
      average: share(children.reduce((sum, c) => sum + c.lessons[i].done, 0), levelCount(lesson.id)),
    })),
  }
}
