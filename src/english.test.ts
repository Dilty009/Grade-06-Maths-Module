import { expect, test, vi } from 'vitest'

const SINHALA = /[\u0D80-\u0DFF]/

/** Every text in the lessons, also those a scene or a question works out later. */
function texts(value: unknown, found: string[] = [], seen = new Set<unknown>()): string[] {
  if (typeof value === 'string') found.push(value)
  if (typeof value !== 'object' || value === null || seen.has(value)) return found
  seen.add(value)
  for (const inner of value instanceof Map || value instanceof Set ? value.values() : Object.values(value)) texts(inner, found, seen)
  return found
}
interface Asked { ask?: string; options?: string[]; right?: string[]; pick?: string[] }
function steps(value: unknown, found: Asked[] = [], seen = new Set<unknown>()): Asked[] {
  if (typeof value !== 'object' || value === null || seen.has(value)) return found
  seen.add(value)
  const step = value as Asked
  if (Array.isArray(step.right) && (step.options || step.pick)) found.push(step)
  for (const inner of Object.values(value)) steps(inner, found, seen)
  return found
}

test('the English medium has no Sinhala left, and its questions can be answered', async () => {
  vi.stubGlobal('localStorage', { getItem: (key: string) => (key === 'g6.medium' ? '"en"' : null), setItem() {}, removeItem() {} })
  const { EN } = await import('./lang')
  expect(EN).toBe(true)
  const files = import.meta.glob(['./practicals/**/*.ts', './turtle/{shell,magic,palindrome,tarsia,zero,maze,multiply,divide}.ts', './wardrobe.ts', './countries.ts', '!./**/*.test.ts'])
  for (const [path, load] of Object.entries(files)) {
    const module = { ...(await load() as object) }
    for (const text of texts(module)) expect(text, path).not.toMatch(SINHALA)
    for (const { ask, options, pick, right } of steps(module)) {
      const all = (options ?? pick)!
      expect(new Set(all).size, `${path}: ${ask} ${all}`).toBe(all.length)
      expect(right!.length && right!.every((r) => all.includes(r)), `${path}: ${ask} ${right}`).toBeTruthy()
    }
  }
})

test("the teacher's page speaks English about a child", async () => {
  vi.stubGlobal('localStorage', { getItem: (key: string) => (key === 'g6.medium' ? '"en"' : null), setItem() {}, removeItem() {} })
  const { lastPlayed, reason } = await import('./teacher/parts')
  const { about, troubleOf } = await import('./teacher/summary')
  const { ACTIVITIES } = await import('./practicals/catalog')
  const now = new Date(2027, 0, 20)
  const [{ id, parts }] = ACTIVITIES
  const rows = parts.slice(0, 3).map((part) => ({ practical: id, part: part.id, stars: 1, feeling: 0, updatedAt: now.toISOString() }))
  const stuck = troubleOf(about({ id: 'a', number: 1, name: 'A' }, { a: rows }, now))!
  for (const text of [...[null, 0, 1, 5].map(lastPlayed), reason(stuck), reason({ kind: 'away', days: 9 }), reason({ kind: 'new' })]) expect(text).not.toMatch(SINHALA)
})
