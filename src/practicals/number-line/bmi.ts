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
  if (picked === 0) return L('0 යනු සාමාන්‍ය අගය යි. ලකුණ බලා පැත්ත තෝරන්න', '0 is the standard value. Look at the sign and choose the side')
  if (picked < 0 !== value < 0) return value > 0 ? L('+ අගයන් ඇත්තේ බිංදුවට දකුණු පසින් ය', 'The + values are to the right of zero') : L('− අගයන් ඇත්තේ බිංදුවට වම් පසින් ය', 'The − values are to the left of zero')
  return L(`0 සිට ${value > 0 ? 'දකුණට' : 'වමට'} ${Math.abs(value)}ක් ගණන් කරන්න`, `Count ${Math.abs(value)} to the ${value > 0 ? 'right' : 'left'} from 0`)
}

const who = (ask: string, fits: (value: number) => boolean, hint: string, praise: string): Step => ({ ask, pick: PEOPLE.map((p) => p.name), right: namesWhere(fits), hint, praise })
const values = PEOPLE.map((p) => p.value)
const [MORE, LESS] = [L('සාමාන්‍ය අගයට වඩා වැඩි', 'Greater than the standard value'), L('සාමාන්‍ය අගයට වඩා අඩු', 'Less than the standard value')]

/** Questions (ii) to (vii) of the exercise. `lit` tells whom each is about once it is answered. */
export const CLINIC_ROUNDS: { question: Question; lit: string[] }[] = [
  { lit: namesWhere((v) => v > 0), question: one(choose(L('+ අගයකින් දැක්වෙන්නේ කුමක් ද?', 'What does a + value explain?'), [MORE, LESS, L('සාමාන්‍ය අගය ම', 'Exactly the standard value')], MORE, L('සාමාන්‍ය අගය 0 ය. + අගයන් ඇත්තේ ඊට දකුණු පසින් ය', 'The standard value is 0. The + values are to the right of it'), L('නිවැරදියි! + අගයක් 0ට වඩා වැඩි ය', 'Correct! + means greater than 0'))) },
  { lit: namesWhere((v) => v < 0), question: one(choose(L('− අගයකින් දැක්වෙන්නේ කුමක් ද?', 'What does a − value explain?'), [MORE, LESS, L('සාමාන්‍ය අගය ම', 'Exactly the standard value')], LESS, L('සාමාන්‍ය අගය 0 ය. − අගයන් ඇත්තේ ඊට වම් පසින් ය', 'The standard value is 0. The − values are to the left of it'), L('නිවැරදියි! − අගයක් 0ට වඩා අඩු ය', 'Correct! − means less than 0'))) },
  { lit: namesWhere((v) => v === Math.max(...values)), question: one(who(L('වැඩි ම අගය ඇත්තේ කුමන සිසුවාට ද?', 'Which student has the highest value?'), (v) => v === Math.max(...values), L('දකුණු පසින් ම සිටින්නේ කවුරුන් දැයි බලන්න', 'Look who is furthest to the right'), L('නිවැරදියි! වැඩි ම අගය +8 වේ', 'Correct! +8 is the highest value'))) },
  { lit: namesWhere((v) => v === Math.min(...values)), question: one(who(L('අඩු ම අගය ඇති සිසුවා හෝ සිසුන් තෝරන්න', 'Who has the lowest value? Is it one student or two?'), (v) => v === Math.min(...values), L('වම් පසින් ම ඇති ස්ථානය බලන්න', 'Look at the place furthest to the left'), L('නිවැරදියි! දෙදෙනා ම සිටින්නේ −3 ස්ථානයේ ය', 'Correct! Both of them are at −3'))) },
  { lit: namesWhere((v) => v > 5 && v < 10), question: one(who(L('අගය +5 සහ +10 අතර වන සිසුන්ට ආහාර පිළිබඳ උපදෙස් ලබා දෙන ලදි. එම සිසුන් කවුරුන් ද?', 'Students with values between +5 and +10 were advised about their diets. Who are they?'), (v) => v > 5 && v < 10, L('+5 සහ +10 අතර ස්ථාන බලන්න', 'Look at the places between +5 and +10'), L('නිවැරදියි! +6 සහ +8', 'Correct! +6 and +8'))) },
  { lit: namesWhere((v) => v < 0 && v > -5), question: one(who(L('අගය 0 සහ −5 අතර වන සිසුන්ට පාසලේ දී අමතර ආහාරයක් ලබා දෙනු ලැබේ. එම සිසුන් කවුරුන් ද?', 'Students with values between 0 and −5 are given an additional meal at school. Who are they?'), (v) => v < 0 && v > -5, L('0 සහ −5 අතර ස්ථාන බලන්න', 'Look at the places between 0 and −5'), L('නිවැරදියි! −1, −3 සහ −3', 'Correct! −1, −3 and −3'))) },
  { lit: [], question: one(pad(L('පන්තියේ ඉතිරි සිසුන් 32 දෙනාගේ අගය, සාමාන්‍ය අගය ම වේ. සංඛ්‍යා රේඛාවේ ඔවුන් සිටිය යුතු ස්ථානය කුමක් ද?', 'The other 32 students of the class have exactly the standard value. Where should they be on the number line?'), L('ස්ථානය', 'at'), 0, L('සංඛ්‍යා රේඛාවේ සාමාන්‍ය අගය ඇති ස්ථානය සිහිපත් කරන්න', 'Remember where the standard value is on the number line'), L('නිවැරදියි! එම 32 දෙනා ම සිටින්නේ 0 ස්ථානයේ ය', 'Correct! All 32 of them are at 0'))) },
]
