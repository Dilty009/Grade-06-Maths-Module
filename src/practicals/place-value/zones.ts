import { L } from '../../lang'
/** Number zones, from the right: each holds three places. */
export const ZONES = [
  { name: L('ඒකක කලාපය', 'units zone'), scale: '', colour: '#2563c9' },
  { name: L('දහස් කලාපය', 'thousands zone'), scale: L('දහස්', 'thousand'), colour: '#d8343c' },
  { name: L('මිලියන කලාපය', 'millions zone'), scale: L('මිලියන', 'million'), colour: '#1f9350' },
  { name: L('බිලියන කලාපය', 'billions zone'), scale: L('බිලියන', 'billion'), colour: '#ee7a12' },
]
/** The twelve places, from the right, as "in the ... place". */
export const AT_PLACES = [
  L('එකස්ථානයේ', 'ones place'), L('දහයස්ථානයේ', 'tens place'), L('සියස්ථානයේ', 'hundreds place'), L('දහස්ථානයේ', 'thousands place'), L('දස දහස්ථානයේ', 'ten thousands place'), L('සිය දහස්ථානයේ', 'hundred thousands place'),
  L('මිලියනස්ථානයේ', 'millions place'), L('දස මිලියනස්ථානයේ', 'ten millions place'), L('සිය මිලියනස්ථානයේ', 'hundred millions place'), L('බිලියනස්ථානයේ', 'billions place'), L('දස බිලියනස්ථානයේ', 'ten billions place'), L('සිය බිලියනස්ථානයේ', 'hundred billions place'),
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
  { id: '1', page: 9, number: 43582, about: L('ඉලක්කම් 5ක සංඛ්‍යාවක්', 'A number with 5 digits'), words: [L('හතළිස් තුන්', 'forty three'), L('පන්සිය අසූ දෙක', 'five hundred eighty two')], zone: 1, place: 2 },
  { id: '2', page: 10, number: 3954871, about: L('ඉලක්කම් 7ක සංඛ්‍යාවක්', 'A number with 7 digits'), words: [L('තුන්', 'three'), L('නවසිය පනස් හතර', 'nine hundred fifty four'), L('අටසිය හැත්තෑ එක', 'eight hundred and seventy one')], zone: 2, place: 5 },
  { id: '3', page: 14, number: 1305552, about: L('කළුතර දිස්ත්‍රික්කයේ ජනගහනය, 2024', 'Population of the Kalutara district, 2024'), words: [L('එක්', 'one'), L('තුන්සිය පන්', 'three hundred five'), L('පන්සිය පනස් දෙක', 'five hundred fifty two')], zone: 1, place: 6 },
  { id: '4', page: 14, number: 2374461, about: L('කොළඹ දිස්ත්‍රික්කයේ ජනගහනය, 2024', 'Population of the Colombo district, 2024'), words: [L('දෙ', 'two'), L('තුන්සිය හැත්තෑ හතර', 'three hundred seventy four'), L('හාරසිය හැට එක', 'four hundred sixty one')], zone: 0, place: 4 },
  { id: '5', page: 11, number: 1444885630, about: L('චීනයේ ජනගහනය, 2021', 'Population of China, 2021'), words: [L('එක්', 'one'), L('හාරසිය හතළිස් හතර', 'four hundred forty four'), L('අටසිය අසූ පන්', 'eight hundred eighty five'), L('හයසිය තිහ', 'six hundred thirty')], zone: 3, place: 9 },
  { id: '6', page: 12, number: 425837525620, about: L('ඉලක්කම් 12ක දැවැන්ත සංඛ්‍යාවක්', 'A giant number with 12 digits'), words: [L('හාරසිය විසිපන්', 'four hundred twenty five'), L('අටසිය තිස්හත්', 'eight hundred thirty seven'), L('පන්සිය විසිපන්', 'five hundred twenty five'), L('හයසිය විස්ස', 'six hundred and twenty')], zone: 2, place: 8 },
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
