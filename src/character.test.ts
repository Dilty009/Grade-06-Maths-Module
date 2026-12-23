import { beforeEach, expect, test, vi } from 'vitest'
import type { SavedCharacter } from './backend/types'
import type { Character } from './wardrobe'

const ID = 'child'
let account: SavedCharacter | null
/** The account, with something that may happen while a request is on its way. */
let meanwhile = () => {}
const server = {
  async myCharacter() { const answer = account; meanwhile(); return answer },
  async saveCharacter(_: string, sent: SavedCharacter) {
    const { newest } = await import('./character')
    account = newest(account ?? undefined, sent)
    const answer = account
    meanwhile()
    return answer
  },
}
/** Each device has its own storage and its own copy of the app. */
async function device(old?: Character) {
  const saved = new Map<string, string>()
  if (old) saved.set(`g6.character.${ID}`, JSON.stringify(old))
  const storage = { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => void saved.set(k, v), removeItem: (k: string) => void saved.delete(k) }
  vi.resetModules()
  vi.stubGlobal('localStorage', storage)
  const app = await import('./character')
  app.loadCharacter(ID)
  const on = <T,>(run: () => T) => { vi.stubGlobal('localStorage', storage); return run() }
  return {
    wear: (c: Character) => on(() => app.saveCharacter(ID, c)),
    sync: (stars = 999, finished: string[] = []) => on(() => app.syncCharacter(ID, server, stars, finished, () => true)),
    figure: () => app.useCharacter.getState().character,
    waiting: () => on(() => app.isWaiting(ID)),
    told: () => on(() => app.readTold(ID)),
  }
}
beforeEach(() => {
  account = null
  meanwhile = () => {}
  vi.useRealTimers()
})

test('a figure from before accounts kept them reaches the account and the next device', async () => {
  const phone = await device({ body: 'girl', hat: 'cap' })
  await phone.sync()
  expect(account!.look).toEqual({ body: 'girl', hat: 'cap' })
  expect(phone.waiting()).toBe(false)
  const laptop = await device()
  await laptop.sync(40)
  expect(laptop.figure()).toEqual({ body: 'girl', hat: 'cap' })
  expect(laptop.told()).toEqual({ told: 40, seen: 40 })
})

test('of two old figures the one with more things is kept, in either order', async () => {
  for (const richFirst of [true, false]) {
    account = null
    const rich = await device({ body: 'girl', hat: 'cap', hair: 'bob' }), plain = await device({ body: 'boy' })
    for (const d of richFirst ? [rich, plain] : [plain, rich]) await d.sync()
    await plain.sync()
    expect(plain.figure()).toEqual({ body: 'girl', hat: 'cap', hair: 'bob' })
  }
})

test('an old figure, or one chosen without an answer, does not replace one that was dressed since', async () => {
  const phone = await device()
  await phone.sync()
  phone.wear({ body: 'girl' })
  await phone.sync()
  const late = await device()
  late.wear({ body: 'boy', hat: 'cap', hair: 'crop' })
  await late.sync()
  expect(late.figure()).toEqual({ body: 'girl' })
})

test('the latest change wins, also when it was made offline or on a slow clock', async () => {
  const phone = await device({ body: 'girl' })
  await phone.sync()
  const laptop = await device()
  await laptop.sync()
  phone.wear({ body: 'girl', hat: 'cap' })
  await new Promise((r) => setTimeout(r, 5))
  laptop.wear({ body: 'girl', hair: 'bob' })
  await laptop.sync()
  await phone.sync()
  expect(phone.figure()).toEqual({ body: 'girl', hair: 'bob' })
  vi.useFakeTimers({ now: new Date('2020-01-01') })
  phone.wear({ body: 'girl', hair: 'bun' })
  await phone.sync()
  await laptop.sync()
  expect(laptop.figure()).toEqual({ body: 'girl', hair: 'bun' })
})

test('what is chosen while a request is on its way is not lost', async () => {
  const phone = await device({ body: 'girl', hat: 'cap' })
  meanwhile = () => { meanwhile = () => {}; phone.wear({ body: 'girl', hat: 'party' }) }
  await phone.sync()
  expect(phone.figure()).toEqual({ body: 'girl', hat: 'party' })
  expect(phone.waiting()).toBe(true)
  await phone.sync()
  expect(account!.look).toEqual({ body: 'girl', hat: 'party' })
  expect(phone.waiting()).toBe(false)
})

test('a figure from the account wears only what was won, and the rest once it is won', async () => {
  account = { look: { body: 'girl', hat: 'crown', wrist: 'watch', hair: 'bob' }, changedAt: new Date().toISOString() }
  const laptop = await device()
  await laptop.sync(10)
  expect(laptop.figure()).toEqual({ body: 'girl', hair: 'bob' })
  await laptop.sync(300, ['time'])
  expect(laptop.figure()).toEqual(account.look)
})
