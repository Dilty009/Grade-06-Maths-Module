import { choose, one, pad, type Question, type Step } from '../question'

/** The eight made-up pupils of the textbook's exercise (page 68): how far each value is from the usual one, which is 0. */
export const PEOPLE = [
  { name: 'A', value: 2 }, { name: 'B', value: 3 }, { name: 'C', value: -1 }, { name: 'D', value: -3 },
  { name: 'E', value: 6 }, { name: 'F', value: 8 }, { name: 'G', value: -3 }, { name: 'H', value: 1 },
]
export const SCALE = { from: -5, to: 10 }
export const CLINIC_LEVELS = [{ id: '1', page: '68' }, { id: '2', page: '68-69' }]

/** Written with its sign, as in the book. */
export const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `\u2212${-n}` : '0')
export const namesWhere = (fits: (value: number) => boolean) => PEOPLE.filter((p) => fits(p.value)).map((p) => p.name)

/** Why a mark is not the right one. */
export function clinicHint(value: number, picked: number) {
  if (picked === 0) return '0 කියන්නේ සාමාන්‍ය අගය. ලකුණ බලලා පැත්ත තෝරන්න'
  if (picked < 0 !== value < 0) return value > 0 ? '+ අගයන් තියෙන්නේ බිංදුවට දකුණු පැත්තේ' : '− අගයන් තියෙන්නේ බිංදුවට වම් පැත්තේ'
  return `0 ඉඳන් ${value > 0 ? 'දකුණට' : 'වමට'} ${Math.abs(value)}ක් ගණන් කරන්න`
}

const who = (ask: string, fits: (value: number) => boolean, hint: string, praise: string): Step => ({ ask, pick: PEOPLE.map((p) => p.name), right: namesWhere(fits), hint, praise })
const values = PEOPLE.map((p) => p.value)
const [MORE, LESS] = ['සාමාන්‍ය අගයට වඩා වැඩි', 'සාමාන්‍ය අගයට වඩා අඩු']

/** Questions (ii) to (vii) of the exercise. `lit` tells whom each is about once it is answered. */
export const CLINIC_ROUNDS: { question: Question; lit: string[] }[] = [
  { lit: namesWhere((v) => v > 0), question: one(choose('+ අගයකින් කියවෙන්නේ මොකක්ද?', [MORE, LESS, 'සාමාන්‍ය අගය ම'], MORE, 'සාමාන්‍ය අගය 0. + තියෙන්නේ ඒකට දකුණු පැත්තේ', 'හරි! + කියන්නේ 0ට වඩා වැඩි')) },
  { lit: namesWhere((v) => v < 0), question: one(choose('− අගයකින් කියවෙන්නේ මොකක්ද?', [MORE, LESS, 'සාමාන්‍ය අගය ම'], LESS, 'සාමාන්‍ය අගය 0. − තියෙන්නේ ඒකට වම් පැත්තේ', 'හරි! − කියන්නේ 0ට වඩා අඩු')) },
  { lit: namesWhere((v) => v === Math.max(...values)), question: one(who('වැඩි ම අගය තියෙන්නේ කාටද?', (v) => v === Math.max(...values), 'දකුණු පැත්තේ ම ඉන්නේ කවුද බලන්න', 'හරි! +8 තමයි වැඩි ම අගය')) },
  { lit: namesWhere((v) => v === Math.min(...values)), question: one(who('අඩු ම අගය තියෙන්නේ කාටද? එක්කෙනෙක් ද, දෙන්නෙක් ද?', (v) => v === Math.min(...values), 'වම් පැත්තේ ම තැන බලන්න', 'හරි! දෙන්නා ම ඉන්නේ −3 තැන')) },
  { lit: namesWhere((v) => v > 5 && v < 10), question: one(who('+5ත් +10ත් අතර ඉන්න අයට ආහාර ගැන උපදෙස් ලැබුණා. ඒ කවුද?', (v) => v > 5 && v < 10, '+5 සහ +10 අතර තැන් බලන්න', 'හරි! +6 සහ +8')) },
  { lit: namesWhere((v) => v < 0 && v > -5), question: one(who('0ත් −5ත් අතර ඉන්න අයට පාසලේදී අමතර ආහාරයක් ලැබෙනවා. ඒ කවුද?', (v) => v < 0 && v > -5, '0 සහ −5 අතර තැන් බලන්න', 'හරි! −1, −3 සහ −3')) },
  { lit: [], question: one(pad('පන්තියේ ඉතිරි 32 දෙනාගේ අගය සාමාන්‍ය අගය ම යි. ඒ අය සංඛ්‍යා රේඛාවේ ඉන්න ඕන කොතනද?', 'තැන', 0, 'සාමාන්‍ය අගය සංඛ්‍යා රේඛාවේ කොතනද කියලා මතක් කරගන්න', 'හරි! ඒ 32 දෙනා ම ඉන්නේ 0 තැන')) },
]
