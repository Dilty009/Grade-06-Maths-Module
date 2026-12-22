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
  const files = import.meta.glob(['./practicals/**/*.ts', './wardrobe.ts', './countries.ts', '!./**/*.test.ts'])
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
