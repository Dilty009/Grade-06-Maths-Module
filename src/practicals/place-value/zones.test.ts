import { expect, it } from 'vitest'
import { askedDigit, CARGOES, cutsFor, digitsOfCargo, nameOf, nameOptions, say, spaced, valueOptions, ZONES } from './zones'

it('writes and cuts numbers in threes from the right', () => {
  expect(CARGOES.map((c) => spaced(c.number))).toEqual(['43 582', '3 954 871', '1 305 552', '2 374 461', '1 444 885 630', '425 837 525 620'])
  expect([5, 7, 10, 12].map(cutsFor)).toEqual([[3], [3, 6], [3, 6, 9], [3, 6, 9]])
})

it('names numbers as the book does', () => {
  expect(say(nameOf(CARGOES[4]))).toBe('එක් බිලියන හාරසිය හතළිස් හතර මිලියන අටසිය අසූ පන් දහස් හයසිය තිහ')
  expect(say(nameOf(CARGOES[5]))).toBe('හාරසිය විසිපන් බිලියන අටසිය තිස්හත් මිලියන පන්සිය විසිපන් දහස් හයසිය විස්ස')
  expect(say(nameOf(CARGOES[3]))).toBe('දෙමිලියන තුන්සිය හැත්තෑ හතර දහස් හාරසිය හැට එක')
})

// Reads the words back as a number, so that a slip in the typed names is caught.
const UNITS: [string, number][] = [['දෙක', 2], ['දෙ', 2], ['තුන්', 3], ['හතර', 4], ['පන්', 5], ['පහ', 5], ['හත්', 7], ['එක්', 1], ['එක', 1]]
const TENS: [string, number][] = [['විස්ස', 20], ['විසි', 20], ['තිහ', 30], ['තිස්', 30], ['හතළිස්', 40], ['පනස්', 50], ['හැට', 60], ['හැත්තෑ', 70], ['අසූ', 80]]
const HUNDREDS: [string, number][] = [['තුන්සිය', 300], ['හාරසිය', 400], ['පන්සිය', 500], ['හයසිය', 600], ['අටසිය', 800], ['නවසිය', 900]]
function read(words: string) {
  let rest = words.replace(/ /g, '')
  let total = 0
  for (const list of [HUNDREDS, TENS, UNITS]) {
    const hit = list.find(([word]) => rest.startsWith(word))
    if (hit) [rest, total] = [rest.slice(hit[0].length), total + hit[1]]
  }
  expect(rest).toBe('')
  return total
}

it('has words that match the digits', () => {
  for (const cargo of CARGOES) expect(cargo.words.map(read)).toEqual(spaced(cargo.number).split(' ').map(Number))
})

it('asks fair questions', () => {
  for (const cargo of CARGOES) {
    expect(new Set(nameOptions(cargo)).size).toBe(3)
    expect(nameOptions(cargo)[0]).toBe(say(nameOf(cargo)))
    expect(cargo.zone).toBeLessThan(cargo.words.length)
    expect(askedDigit(cargo)).toBeGreaterThan(0)
    expect(digitsOfCargo(cargo).at(-1 - cargo.place)).toBe(askedDigit(cargo))
    expect(valueOptions(cargo)[1]).toBe(askedDigit(cargo) * 10 ** cargo.place)
  }
  expect(ZONES).toHaveLength(4)
})
