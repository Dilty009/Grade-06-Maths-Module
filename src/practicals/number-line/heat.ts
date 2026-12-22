import { L } from '../../lang'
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
      set(40, '☀️', L('තදින් අව්ව තියෙන දවසක් 40 °C', 'A hot sunny day, 40 °C'), L('බිංදුවට වඩා 40ක් උඩින්', '40 above zero')),
      set(15, '🌧️', L('වැස්ස තියෙන දවසක් 15 °C', 'A rainy day, 15 °C'), L('බිංදුවට වඩා 15ක් උඩින්', '15 above zero')),
      set(0, '🧊', L('වතුර මිදෙන්න පටන් ගන්න, හරි ම සීතල දවසක් 0 °C', 'A cold day at the freezing point, 0 °C'), L('බිංදුව ධනත් නෙවෙයි, සෘණත් නෙවෙයි', 'Zero is neither positive nor negative')),
      set(-10, '❄️', L(`අයිස් පිරිලා, දැඩි සීතල දවසක් ${num(-10)} °C`, `A very cold day with heavy snow, ${num(-10)} °C`), L('බිංදුවට වඩා 10ක් පහළින්. මේක සෘණ සංඛ්‍යාවක්!', '10 below zero. This is a negative number!')),
    ],
  },
  {
    id: '2', page: '58-59', scene: 'sea', from: -200, to: 100, step: 50, every: 50, start: 50,
    tasks: [
      set(0, '🌊', L('මුහුදු මට්ටමට 0 ලකුණු කරන්න', 'Mark 0 at sea level'), L('මුහුදු මට්ටම කියන්නේ බිංදුව', 'Sea level is zero'), L('මුහුදු මට්ටම', 'Sea level')),
      set(100, '🏔️', L('අයිස් කන්දේ මුදුන මුහුදු මට්ටමේ ඉඳන් මීටර 100ක් උඩින්', 'The peak of the iceberg is 100 m above sea level'), L('උඩ තියෙන ඒවා ධනයි', 'What is above is positive')),
      set(-200, '🧊', L('අයිස් කන්දේ පතුල මුහුදු මට්ටමේ ඉඳන් මීටර 200ක් පහළින්', 'The bottom of the iceberg is 200 m below sea level'), L(`පහළ තියෙන ඒවා සෘණයි. ඒ නිසා ${num(-200)}`, `What is below is negative, so it is ${num(-200)}`)),
      { kind: 'ask', text: L('අයිස් කන්දේ වැඩි කොටසක් තියෙන්නේ කොහෙද?', 'Where is the bigger section of the iceberg?'), options: [L('මුහුදු මට්ටමට උඩින්', 'Above sea level'), L('මුහුදු මට්ටමට පහළින්', 'Below sea level')], right: L('මුහුදු මට්ටමට පහළින්', 'Below sea level'), hint: L('100 සහ 200, වැඩි මොකක්ද?', 'Which is more, 100 or 200?') },
    ],
  },
  {
    id: '3', page: '59', scene: 'canal', from: -5, to: 6, step: 1, every: 1, start: -2,
    tasks: [
      { kind: 'read', to: -2, name: L('1 රූපය', 'Picture 1'), text: L('1 රූපය: වාන් ඇළේ ජල මට්ටම කීයද?', 'Picture 1: what is the water level in the spillway?'), options: [2, 0, -2], done: L(`වතුර තියෙන්නේ බිංදුවට පහළින්, ඒ නිසා ${num(-2)}`, `The water is below zero, so it is ${num(-2)}`) },
      { kind: 'read', to: 0, name: L('2 රූපය', 'Picture 2'), text: L('2 රූපය: දැන් ජල මට්ටම කීයද?', 'Picture 2: what is the water level now?'), options: [-1, 0, 1], done: L('වතුර හරියට ම බිංදුවේ', 'The water is exactly at zero') },
      { kind: 'read', to: 3, name: L('3 රූපය', 'Picture 3'), text: L('3 රූපය: දැන් ජල මට්ටම කීයද?', 'Picture 3: what is the water level now?'), options: [-3, 3, 5], done: L('වතුර බිංදුවට උඩින්, ඒ නිසා 3', 'The water is above zero, so it is 3') },
      { kind: 'ask', text: L('වතුර වැඩියෙන් ම තිබුණේ කොයි රූපයේද?', 'In which picture was the water level the highest?'), options: [L('1 රූපය', 'Picture 1'), L('2 රූපය', 'Picture 2'), L('3 රූපය', 'Picture 3')], right: L('3 රූපය', 'Picture 3'), hint: L(`${num(-2)}, 0, 3. විශාල ම එක මොකක්ද?`, `${num(-2)}, 0, 3. Which is the largest?`) },
    ],
  },
  {
    id: '4', page: '64-65', scene: 'heat', from: -20, to: 30, step: 1, every: 5, start: 15,
    tasks: [
      set(-12, '⛄', L(`රුසියාවේ මොස්කව් ${num(-12)} °C`, `Moscow in Russia, ${num(-12)} °C`), L('බිංදුවට වඩා 12ක් පහළින්', '12 below zero'), L('මොස්කව්', 'Moscow')),
      set(5, '🗼', L('ජපානයේ ටෝකියෝ 5 °C', 'Tokyo in Japan, 5 °C'), L('බිංදුවට වඩා 5ක් උඩින්', '5 above zero'), L('ටෝකියෝ', 'Tokyo')),
      set(-3, '🎡', L(`එංගලන්තයේ ලන්ඩන් ${num(-3)} °C`, `London in England, ${num(-3)} °C`), L('බිංදුවට වඩා 3ක් පහළින්', '3 below zero'), L('ලන්ඩන්', 'London')),
      set(27, '🌴', L('ශ්‍රී ලංකාවේ යාපනය 27 °C', 'Jaffna in Sri Lanka, 27 °C'), L('යාපනය රස්නෙයි', 'Jaffna is hot'), L('යාපනය', 'Jaffna')),
      { kind: 'ask', text: L('උෂ්ණත්වය අඩු ම නගරය මොකක්ද?', 'Which city recorded the lowest temperature?'), options: [L('ටෝකියෝ', 'Tokyo'), L('ලන්ඩන්', 'London'), L('මොස්කව්', 'Moscow')], right: L('මොස්කව්', 'Moscow'), hint: L('පහළින් ම තිබුණු උෂ්ණත්වය මොකක්ද?', 'Which temperature was the lowest down?') },
      { kind: 'ask', text: L('උෂ්ණත්වය වැඩි ම නගරය මොකක්ද?', 'Which city recorded the highest temperature?'), options: [L('ටෝකියෝ', 'Tokyo'), L('යාපනය', 'Jaffna'), L('ලන්ඩන්', 'London')], right: L('යාපනය', 'Jaffna'), hint: L('උඩින් ම තිබුණු උෂ්ණත්වය මොකක්ද?', 'Which temperature was the highest up?') },
      { kind: 'ask', text: L(`මොස්කව් (${num(-12)}) ටෝකියෝට (5) වඩා ඒකක කීයක් අඩුද?`, `By how many units is the temperature in Moscow (${num(-12)}) less than in Tokyo (5)?`), options: ['7', '12', '17'], right: '17', hint: L(`${num(-12)} ඉඳන් 0ට 12යි. 0 ඉඳන් 5ට 5යි`, `From ${num(-12)} to 0 is 12. From 0 to 5 is 5`) },
      { kind: 'ask', text: L('වැඩි වෙනස තියෙන්නේ කොයි නගර දෙක අතරද?', 'Which two cities have the bigger difference in temperature?'), options: [L('ටෝකියෝ, මොස්කව්', 'Tokyo and Moscow'), L('ටෝකියෝ, යාපනය', 'Tokyo and Jaffna')], right: L('ටෝකියෝ, යාපනය', 'Tokyo and Jaffna'), hint: L(`එක වෙනසක් 17යි. 5 ඉඳන් 27ට කීයද?`, 'One difference is 17. How much is it from 5 to 27?') },
    ],
  },
]

export const levelsOf = (gauge: Gauge) => marksOf(gauge)
