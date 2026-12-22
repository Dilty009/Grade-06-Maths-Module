/** Number zones, from the right: each holds three places. */
export const ZONES = [
  { name: 'ඒකක කලාපය', scale: '', colour: '#2563c9' },
  { name: 'දහස් කලාපය', scale: 'දහස්', colour: '#d8343c' },
  { name: 'මිලියන කලාපය', scale: 'මිලියන', colour: '#1f9350' },
  { name: 'බිලියන කලාපය', scale: 'බිලියන', colour: '#ee7a12' },
]
/** The twelve places, from the right, as "in the ... place". */
export const AT_PLACES = [
  'එකස්ථානයේ', 'දහයස්ථානයේ', 'සියස්ථානයේ', 'දහස්ථානයේ', 'දස දහස්ථානයේ', 'සිය දහස්ථානයේ',
  'මිලියනස්ථානයේ', 'දස මිලියනස්ථානයේ', 'සිය මිලියනස්ථානයේ', 'බිලියනස්ථානයේ', 'දස බිලියනස්ථානයේ', 'සිය බිලියනස්ථානයේ',
]

export interface Cargo {
  id: string
  /** Page of the pupils' textbook. */
  page: number
  number: number
  /** Where the number comes from. */
  about: string
  /** The words for each zone, from the left, without the name of the zone. */
  words: string[]
  /** The carriage whose zone is asked, counted from the right. */
  zone: number
  /** The digit whose value is asked, counted from the right. */
  place: number
}

// Numbers from the pupils' textbook, from five digits up to twelve.
export const CARGOES: Cargo[] = [
  { id: '1', page: 9, number: 43582, about: 'ඉලක්කම් 5ක සංඛ්‍යාවක්', words: ['හතළිස් තුන්', 'පන්සිය අසූ දෙක'], zone: 1, place: 2 },
  { id: '2', page: 10, number: 3954871, about: 'ඉලක්කම් 7ක සංඛ්‍යාවක්', words: ['තුන්', 'නවසිය පනස් හතර', 'අටසිය හැත්තෑ එක'], zone: 2, place: 5 },
  { id: '3', page: 14, number: 1305552, about: 'කළුතර දිස්ත්‍රික්කයේ ජනගහනය, 2024', words: ['එක්', 'තුන්සිය පන්', 'පන්සිය පනස් දෙක'], zone: 1, place: 6 },
  { id: '4', page: 14, number: 2374461, about: 'කොළඹ දිස්ත්‍රික්කයේ ජනගහනය, 2024', words: ['දෙ', 'තුන්සිය හැත්තෑ හතර', 'හාරසිය හැට එක'], zone: 0, place: 4 },
  { id: '5', page: 11, number: 1444885630, about: 'චීනයේ ජනගහනය, 2021', words: ['එක්', 'හාරසිය හතළිස් හතර', 'අටසිය අසූ පන්', 'හයසිය තිහ'], zone: 3, place: 9 },
  { id: '6', page: 12, number: 425837525620, about: 'ඉලක්කම් 12ක දැවැන්ත සංඛ්‍යාවක්', words: ['හාරසිය විසිපන්', 'අටසිය තිස්හත්', 'පන්සිය විසිපන්', 'හයසිය විස්ස'], zone: 2, place: 8 },
]

export const digitsOfCargo = (cargo: Cargo) => [...String(cargo.number)].map(Number)
/** How many digits stand to the right of each cut. */
export const cutsFor = (length: number) => [3, 6, 9].filter((c) => c < length)
/** The accepted way of writing: a small space between zones. */
export const spaced = (n: number) => String(n).replace(/(\d)(?=(\d{3})+$)/g, '$1 ')

export interface Phrase { text: string; zone: number }

/** The number in words, zone by zone. `scales` can put wrong zone names in, for the wrong answers. */
function phrases(words: string[], scales: number[]): Phrase[] {
  return words.map((word, i) => {
    const scale = ZONES[scales[i]].scale
    return { text: !scale ? word : word === 'දෙ' ? `${word}${scale}` : `${word} ${scale}`, zone: scales[i] }
  })
}
export const nameOf = (cargo: Cargo) => phrases(cargo.words, cargo.words.map((_, i) => cargo.words.length - 1 - i))
export const say = (name: Phrase[]) => name.map((p) => p.text).join(' ')

/** The right name and two with the zones mixed up. */
export function nameOptions(cargo: Cargo): string[] {
  const zones = cargo.words.map((_, i) => cargo.words.length - 1 - i)
  const wrong = zones.length === 2 ? [[2, 0], [3, 0]]
    : zones.length === 3 ? [[1, 2, 0], [3, 1, 0]]
      : [[2, 3, 1, 0], [3, 1, 2, 0]]
  return [zones, ...wrong].map((scales) => say(phrases(cargo.words, scales)))
}

export const askedDigit = (cargo: Cargo) => Math.floor(cargo.number / 10 ** cargo.place) % 10
export function valueOptions(cargo: Cargo): number[] {
  const value = askedDigit(cargo) * 10 ** cargo.place
  return [value / 10, value, value * 10]
}
