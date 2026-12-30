import { EN, L } from '../lang'

/** Palindromic numbers, pages 8 to 12. */
export const mirrorOf = (n: number) => Number(String(n).split('').reverse().join(''))
export const isPalindrome = (n: number) => String(n) === String(n).split('').reverse().join('')
export const addMirror = (n: number) => n + mirrorOf(n)
/** The numbers from the first to the palindrome, or null when there is none within `most` sums. At least one sum is made, as on page 12. */
export function chain(n: number, most = 30): number[] | null {
  const all = [n]
  while (all.length <= most) {
    all.push(addMirror(all.at(-1)!))
    if (isPalindrome(all.at(-1)!)) return all
  }
  return null
}

export interface Word { text: string; letters: string[]; same: boolean }
/** Signs that belong to a letter stay with it. In English, spaces and capitals do not count. */
const lettersOf = (text: string) => (EN ? [...text.toUpperCase().replace(/[^A-Z]/g, '')] : text.replace(/\s/g, '').match(/[\u0D85-\u0DC6][\u0DCA-\u0DDF\u0D82\u0D83]*/g) ?? [])
const word = (text: string): Word => {
  const letters = lettersOf(text)
  return { text, letters, same: letters.join() === [...letters].reverse().join() }
}
/** From the talk between Nayana and his father, or for the English medium from the list on page 9. */
export const WORDS = L(['නයන', 'මේසය', 'රතු කතුර', 'ලාල් කොල්ලා', 'බඳින්න', 'වඩු මඩුව', 'නාගොඩ ගොනා'], ['noon', 'vote', 'level', 'redder', 'devil', 'Rise to vote sir', 'No devil lived on']).map(word)

export interface Family {
  id: string
  numbers: number[]
  /** What all of them have after the first sum. */
  meet: number
  features: { right: string[]; /** With some that do not fit, in the order to show them. */ all: string[] }
  /** The other numbers with the same features. */
  others: number[]
  /** Numbers that miss one of the features. */
  strangers: number[]
}
const threeDigits = Array.from({ length: 900 }, (_, i) => i + 100)
const family = (id: string, numbers: number[], middle: number, sum: number, wrong: string[], strangers: number[], extra: string[] = []): Family => {
  const right = [L('ඉලක්කම් 3කි', '3 digits'), L(`මැද ඉලක්කම ${middle} වේ`, `Middle digit ${middle}`), L(`ඉලක්කම්වල එකතුව ${sum} වේ`, `Sum of digits ${sum}`), ...extra]
  return {
    id, numbers, meet: addMirror(numbers[0]), strangers,
    features: { right, all: [wrong[0], right[1], right[0], wrong[1], ...right.slice(2)] },
    others: threeDigits.filter((n) => {
      const [a, b, c] = [...String(n)].map(Number)
      return b === middle && a + b + c === sum && !numbers.includes(n)
    }),
  }
}
export const FAMILIES = [
  family('4', [168, 762, 366, 465, 960], 6, 15, [L('සියලු ඉලක්කම් ඉරට්ට ය', 'All are even'), L('මුල් ඉලක්කම 1 වේ', 'First digit 1')], [276, 369, 546, 681]),
  family('5', [880, 286, 781, 583, 484], 8, 16, [L('සියලු ඉලක්කම් ඔත්තේ ය', 'All are odd'), L('අවසන් ඉලක්කම 0 වේ', 'Last digit 0')], [178, 586, 673], [L('දෙපැත්තේ ඉලක්කම් දෙකේ එකතුව = මැද ඉලක්කම', 'The two outer digits add up to the middle one')]),
]
