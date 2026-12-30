import { L } from '../../lang'
/** The five digits from the student book, p. 8. Each may be used once. */
export const DIGITS = [9, 1, 5, 0, 8]

export type Reason = 'leading-zero' | 'rule' | 'not-best'

export interface Mission {
  id: string
  ask: string
  length: number
  want: 'largest' | 'smallest'
  rule?: { test(n: number): boolean; reminder: string }
  /** Asked once the number is right. */
  then?: { ask: string; options: string[]; answer: string }
}

export const MISSIONS: Mission[] = [
  { id: '1', ask: L('ඉලක්කම් පහ ම යොදා සෑදිය හැකි විශාල ම සංඛ්‍යාව සාදන්න', 'Make the largest number using all five digits'), length: 5, want: 'largest' },
  {
    id: '2', ask: L('ඉලක්කම් පහ ම යොදා, දහස්ථානයේ 0 ඇති විශාල ම සංඛ්‍යාව සාදන්න', 'Make the largest number with 0 in the thousands place'), length: 5, want: 'largest',
    rule: { test: (n) => Math.floor(n / 1000) % 10 === 0, reminder: L('දහස්ථානයේ 0 තිබිය යුතු ය', '0 must be in the thousands place') },
    then: { ask: L('මෙම සංඛ්‍යාවේ සියස්ථානයේ ඇති ඉලක්කමෙන් දැක්වෙන අගය කීය ද?', 'What is the value represented by the digit in the hundreds place?'), options: ['8', '80', '800'], answer: '800' },
  },
  {
    id: '3', ask: L('ඉලක්කම් පහ ම යොදා සෑදිය හැකි කුඩා ම සංඛ්‍යාව සාදන්න', 'Make the smallest number using all five digits'), length: 5, want: 'smallest',
    then: { ask: L('මෙම සංඛ්‍යාවේ 5 ඉලක්කමෙන් දැක්වෙන අගය කීය ද?', 'What is the value represented by the digit 5 in this number?'), options: ['50', '500', '5000'], answer: '500' },
  },
  {
    id: '4', ask: L('ඉලක්කම් තුනක් යොදා සෑදිය හැකි විශාල ම ඔත්තේ සංඛ්‍යාව සාදන්න', 'Make the largest odd number using three digits'), length: 3, want: 'largest',
    rule: { test: (n) => n % 2 === 1, reminder: L('ඔත්තේ සංඛ්‍යාවක එකස්ථානයේ 1, 3, 5, 7 හෝ 9 තිබිය යුතු ය', 'An odd number has 1, 3, 5, 7 or 9 in the ones place') },
    then: {
      ask: L('මෙම සංඛ්‍යාව කියවන නිවැරදි ආකාරය තෝරන්න', 'How do you read this number?'),
      options: [L('නවසිය පනස්අට', 'Nine hundred fifty eight'), L('නවසිය අසූපහ', 'Nine hundred eighty five'), L('අටසිය අනූපහ', 'Eight hundred ninety five')], answer: L('නවසිය අසූපහ', 'Nine hundred eighty five'),
    },
  },
  {
    id: '5', ask: L('ඉලක්කම් හතරක් යොදා සෑදිය හැකි විශාල ම ඉරට්ට සංඛ්‍යාව සාදන්න', 'Make the largest even number using four digits'), length: 4, want: 'largest',
    rule: { test: (n) => n % 2 === 0, reminder: L('ඉරට්ට සංඛ්‍යාවක එකස්ථානයේ 0, 2, 4, 6 හෝ 8 තිබිය යුතු ය', 'An even number has 0, 2, 4, 6 or 8 in the ones place') },
  },
]

function arrangements(digits: number[], length: number): number[][] {
  if (length === 0) return [[]]
  return digits.flatMap((d, i) => arrangements(digits.filter((_, j) => j !== i), length - 1).map((rest) => [d, ...rest]))
}

export const toNumber = (digits: number[]) => digits.reduce((n, d) => n * 10 + d, 0)

export function answerTo(mission: Mission): number {
  const allowed = arrangements(DIGITS, mission.length)
    .filter((digits) => digits[0] !== 0)
    .map(toNumber)
    .filter((n) => mission.rule?.test(n) ?? true)
  return mission.want === 'largest' ? Math.max(...allowed) : Math.min(...allowed)
}

/** Why the child's number is not the answer yet, or null when it is right. */
export function problemWith(mission: Mission, digits: number[]): Reason | null {
  if (digits[0] === 0) return 'leading-zero'
  const n = toNumber(digits)
  if (mission.rule && !mission.rule.test(n)) return 'rule'
  return n === answerTo(mission) ? null : 'not-best'
}
