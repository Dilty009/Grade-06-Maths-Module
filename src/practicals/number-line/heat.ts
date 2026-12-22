import { marksOf, num } from './line'

export type Reading =
  /** Bring the level to a number. Its name, if it has one, then stays beside it. */
  | { kind: 'set'; to: number; text: string; icon: string; done: string; name?: string }
  /** Say where the level stands. */
  | { kind: 'read'; to: number; text: string; options: number[]; done: string; name?: string }
  /** A question about what was found. */
  | { kind: 'ask'; text: string; options: string[]; right: string; hint: string }

export interface Gauge {
  id: string
  /** Where it is in the pupils' textbook. */
  page: string
  scene: 'heat' | 'sea' | 'canal'
  from: number
  to: number
  step: number
  /** Numbers are written at multiples of this. */
  every: number
  start: number
  tasks: Reading[]
}

const set = (to: number, icon: string, text: string, done: string, name?: string): Reading => ({ kind: 'set', to, icon, text, done, name })

export const GAUGES: Gauge[] = [
  {
    id: '1', page: '55', scene: 'heat', from: -40, to: 60, step: 5, every: 10, start: 25,
    tasks: [
      set(40, '☀️', 'තදින් අව්ව තියෙන දවසක් 40 °C', 'බිංදුවට වඩා 40ක් උඩින්'),
      set(15, '🌧️', 'වැස්ස තියෙන දවසක් 15 °C', 'බිංදුවට වඩා 15ක් උඩින්'),
      set(0, '🧊', 'වතුර මිදෙන්න පටන් ගන්න, හරි ම සීතල දවසක් 0 °C', 'බිංදුව ධනත් නෙවෙයි, සෘණත් නෙවෙයි'),
      set(-10, '❄️', `අයිස් පිරිලා, දැඩි සීතල දවසක් ${num(-10)} °C`, 'බිංදුවට වඩා 10ක් පහළින්. මේක සෘණ සංඛ්‍යාවක්!'),
    ],
  },
  {
    id: '2', page: '58-59', scene: 'sea', from: -200, to: 100, step: 50, every: 50, start: 50,
    tasks: [
      set(0, '🌊', 'මුහුදු මට්ටමට 0 ලකුණු කරන්න', 'මුහුදු මට්ටම කියන්නේ බිංදුව', 'මුහුදු මට්ටම'),
      set(100, '🏔️', 'අයිස් කන්දේ මුදුන මුහුදු මට්ටමේ ඉඳන් මීටර 100ක් උඩින්', 'උඩ තියෙන ඒවා ධනයි'),
      set(-200, '🧊', 'අයිස් කන්දේ පතුල මුහුදු මට්ටමේ ඉඳන් මීටර 200ක් පහළින්', `පහළ තියෙන ඒවා සෘණයි. ඒ නිසා ${num(-200)}`),
      { kind: 'ask', text: 'අයිස් කන්දේ වැඩි කොටසක් තියෙන්නේ කොහෙද?', options: ['මුහුදු මට්ටමට උඩින්', 'මුහුදු මට්ටමට පහළින්'], right: 'මුහුදු මට්ටමට පහළින්', hint: '100 සහ 200, වැඩි මොකක්ද?' },
    ],
  },
  {
    id: '3', page: '59', scene: 'canal', from: -5, to: 6, step: 1, every: 1, start: -2,
    tasks: [
      { kind: 'read', to: -2, name: '1 රූපය', text: '1 රූපය: වාන් ඇළේ ජල මට්ටම කීයද?', options: [2, 0, -2], done: `වතුර තියෙන්නේ බිංදුවට පහළින්, ඒ නිසා ${num(-2)}` },
      { kind: 'read', to: 0, name: '2 රූපය', text: '2 රූපය: දැන් ජල මට්ටම කීයද?', options: [-1, 0, 1], done: 'වතුර හරියට ම බිංදුවේ' },
      { kind: 'read', to: 3, name: '3 රූපය', text: '3 රූපය: දැන් ජල මට්ටම කීයද?', options: [-3, 3, 5], done: 'වතුර බිංදුවට උඩින්, ඒ නිසා 3' },
      { kind: 'ask', text: 'වතුර වැඩියෙන් ම තිබුණේ කොයි රූපයේද?', options: ['1 රූපය', '2 රූපය', '3 රූපය'], right: '3 රූපය', hint: `${num(-2)}, 0, 3. විශාල ම එක මොකක්ද?` },
    ],
  },
  {
    id: '4', page: '64-65', scene: 'heat', from: -20, to: 30, step: 1, every: 5, start: 15,
    tasks: [
      set(-12, '⛄', `රුසියාවේ මොස්කව් ${num(-12)} °C`, 'බිංදුවට වඩා 12ක් පහළින්', 'මොස්කව්'),
      set(5, '🗼', 'ජපානයේ ටෝකියෝ 5 °C', 'බිංදුවට වඩා 5ක් උඩින්', 'ටෝකියෝ'),
      set(-3, '🎡', `එංගලන්තයේ ලන්ඩන් ${num(-3)} °C`, 'බිංදුවට වඩා 3ක් පහළින්', 'ලන්ඩන්'),
      set(27, '🌴', 'ශ්‍රී ලංකාවේ යාපනය 27 °C', 'යාපනය රස්නෙයි', 'යාපනය'),
      { kind: 'ask', text: 'උෂ්ණත්වය අඩු ම නගරය මොකක්ද?', options: ['ටෝකියෝ', 'ලන්ඩන්', 'මොස්කව්'], right: 'මොස්කව්', hint: 'පහළින් ම තිබුණු උෂ්ණත්වය මොකක්ද?' },
      { kind: 'ask', text: 'උෂ්ණත්වය වැඩි ම නගරය මොකක්ද?', options: ['ටෝකියෝ', 'යාපනය', 'ලන්ඩන්'], right: 'යාපනය', hint: 'උඩින් ම තිබුණු උෂ්ණත්වය මොකක්ද?' },
      { kind: 'ask', text: `මොස්කව් (${num(-12)}) ටෝකියෝට (5) වඩා ඒකක කීයක් අඩුද?`, options: ['7', '12', '17'], right: '17', hint: `${num(-12)} ඉඳන් 0ට 12යි. 0 ඉඳන් 5ට 5යි` },
      { kind: 'ask', text: 'වැඩි වෙනස තියෙන්නේ කොයි නගර දෙක අතරද?', options: ['ටෝකියෝ, මොස්කව්', 'ටෝකියෝ, යාපනය'], right: 'ටෝකියෝ, යාපනය', hint: `එක වෙනසක් 17යි. 5 ඉඳන් 27ට කීයද?` },
    ],
  },
]

export const levelsOf = (gauge: Gauge) => marksOf(gauge)
