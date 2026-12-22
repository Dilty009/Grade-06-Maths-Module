import type { Progress } from './types'

export const keyOf = (p: Pick<Progress, 'practical' | 'part'>) => `${p.practical}/${p.part}`

/**
 * Keeps the best stars and the newest rating, so replaying never loses a result.
 * The count of mistakes is a running total, so the highest one is the latest.
 */
export function mergeOne(a: Progress | undefined, b: Progress): Progress {
  if (!a) return b
  const [older, newer] = a.updatedAt <= b.updatedAt ? [a, b] : [b, a]
  const merged: Progress = { ...newer, stars: Math.max(a.stars, b.stars), feeling: newer.feeling || older.feeling }
  if (a.mistakes !== undefined || b.mistakes !== undefined) merged.mistakes = Math.max(a.mistakes ?? 0, b.mistakes ?? 0)
  return merged
}

export function mergeAll(...lists: Progress[][]): Progress[] {
  const byKey = new Map<string, Progress>()
  for (const row of lists.flat()) byKey.set(keyOf(row), mergeOne(byKey.get(keyOf(row)), row))
  return [...byKey.values()]
}
