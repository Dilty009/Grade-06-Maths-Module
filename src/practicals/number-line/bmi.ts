import { L } from '../../lang'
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
  if (picked === 0) return L('0 කියන්නේ සාමාන්‍ය අගය. ලකුණ බලලා පැත්ත තෝරන්න', '0 is the standard value. Look at the sign and choose the side')
  if (picked < 0 !== value < 0) return value > 0 ? L('+ අගයන් තියෙන්නේ බිංදුවට දකුණු පැත්තේ', 'The + values are to the right of zero') : L('− අගයන් තියෙන්නේ බිංදුවට වම් පැත්තේ', 'The − values are to the left of zero')
  return L(`0 ඉඳන් ${value > 0 ? 'දකුණට' : 'වමට'} ${Math.abs(value)}ක් ගණන් කරන්න`, `Count ${Math.abs(value)} to the ${value > 0 ? 'right' : 'left'} from 0`)
}

const who = (ask: string, fits: (value: number) => boolean, hint: string, praise: string): Step => ({ ask, pick: PEOPLE.map((p) => p.name), right: namesWhere(fits), hint, praise })
const values = PEOPLE.map((p) => p.value)
const [MORE, LESS] = [L('සාමාන්‍ය අගයට වඩා වැඩි', 'Greater than the standard value'), L('සාමාන්‍ය අගයට වඩා අඩු', 'Less than the standard value')]

/** Questions (ii) to (vii) of the exercise. `lit` tells whom each is about once it is answered. */
export const CLINIC_ROUNDS: { question: Question; lit: string[] }[] = [
  { lit: namesWhere((v) => v > 0), question: one(choose(L('+ අගයකින් කියවෙන්නේ මොකක්ද?', 'What does a + value explain?'), [MORE, LESS, L('සාමාන්‍ය අගය ම', 'Exactly the standard value')], MORE, L('සාමාන්‍ය අගය 0. + තියෙන්නේ ඒකට දකුණු පැත්තේ', 'The standard value is 0. The + values are to the right of it'), L('හරි! + කියන්නේ 0ට වඩා වැඩි', 'Correct! + means greater than 0'))) },
  { lit: namesWhere((v) => v < 0), question: one(choose(L('− අගයකින් කියවෙන්නේ මොකක්ද?', 'What does a − value explain?'), [MORE, LESS, L('සාමාන්‍ය අගය ම', 'Exactly the standard value')], LESS, L('සාමාන්‍ය අගය 0. − තියෙන්නේ ඒකට වම් පැත්තේ', 'The standard value is 0. The − values are to the left of it'), L('හරි! − කියන්නේ 0ට වඩා අඩු', 'Correct! − means less than 0'))) },
  { lit: namesWhere((v) => v === Math.max(...values)), question: one(who(L('වැඩි ම අගය තියෙන්නේ කාටද?', 'Which student has the highest value?'), (v) => v === Math.max(...values), L('දකුණු පැත්තේ ම ඉන්නේ කවුද බලන්න', 'Look who is furthest to the right'), L('හරි! +8 තමයි වැඩි ම අගය', 'Correct! +8 is the highest value'))) },
  { lit: namesWhere((v) => v === Math.min(...values)), question: one(who(L('අඩු ම අගය තියෙන්නේ කාටද? එක්කෙනෙක් ද, දෙන්නෙක් ද?', 'Who has the lowest value? Is it one student or two?'), (v) => v === Math.min(...values), L('වම් පැත්තේ ම තැන බලන්න', 'Look at the place furthest to the left'), L('හරි! දෙන්නා ම ඉන්නේ −3 තැන', 'Correct! Both of them are at −3'))) },
  { lit: namesWhere((v) => v > 5 && v < 10), question: one(who(L('+5ත් +10ත් අතර ඉන්න අයට ආහාර ගැන උපදෙස් ලැබුණා. ඒ කවුද?', 'Students with values between +5 and +10 were advised about their diets. Who are they?'), (v) => v > 5 && v < 10, L('+5 සහ +10 අතර තැන් බලන්න', 'Look at the places between +5 and +10'), L('හරි! +6 සහ +8', 'Correct! +6 and +8'))) },
  { lit: namesWhere((v) => v < 0 && v > -5), question: one(who(L('0ත් −5ත් අතර ඉන්න අයට පාසලේදී අමතර ආහාරයක් ලැබෙනවා. ඒ කවුද?', 'Students with values between 0 and −5 are given an additional meal at school. Who are they?'), (v) => v < 0 && v > -5, L('0 සහ −5 අතර තැන් බලන්න', 'Look at the places between 0 and −5'), L('හරි! −1, −3 සහ −3', 'Correct! −1, −3 and −3'))) },
  { lit: [], question: one(pad(L('පන්තියේ ඉතිරි 32 දෙනාගේ අගය සාමාන්‍ය අගය ම යි. ඒ අය සංඛ්‍යා රේඛාවේ ඉන්න ඕන කොතනද?', 'The other 32 students of the class have exactly the standard value. Where should they be on the number line?'), L('තැන', 'at'), 0, L('සාමාන්‍ය අගය සංඛ්‍යා රේඛාවේ කොතනද කියලා මතක් කරගන්න', 'Remember where the standard value is on the number line'), L('හරි! ඒ 32 දෙනා ම ඉන්නේ 0 තැන', 'Correct! All 32 of them are at 0'))) },
]
