import type { Progress } from './types'

export const keyOf = (p: Pick<Progress, 'practical' | 'part'>) => `${p.practical}/${p.part}`

/** Keeps the best stars and the newest rating, so replaying never loses a result. */
export function mergeOne(a: Progress | undefined, b: Progress): Progress {
  if (!a) return b
  const [older, newer] = a.updatedAt <= b.updatedAt ? [a, b] : [b, a]
  return { ...newer, stars: Math.max(a.stars, b.stars), feeling: newer.feeling || older.feeling }
}

export function mergeAll(...lists: Progress[][]): Progress[] {
  const byKey = new Map<string, Progress>()
  for (const row of lists.flat()) byKey.set(keyOf(row), mergeOne(byKey.get(keyOf(row)), row))
  return [...byKey.values()]
}
