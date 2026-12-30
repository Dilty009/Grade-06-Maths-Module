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
      set(40, '☀️', L('තද අව්ව ඇති දිනයක උෂ්ණත්වය 40 °C කි. එය උෂ්ණත්වමානයේ දක්වන්න', 'A hot sunny day, 40 °C'), L('බිංදුවට වඩා 40ක් ඉහළින්', '40 above zero')),
      set(15, '🌧️', L('වැසි සහිත දිනයක උෂ්ණත්වය 15 °C කි. එය උෂ්ණත්වමානයේ දක්වන්න', 'A rainy day, 15 °C'), L('බිංදුවට වඩා 15ක් ඉහළින්', '15 above zero')),
      set(0, '🧊', L('ජලය මිදීම ආරම්භ වන සීතල දිනයක උෂ්ණත්වය 0 °C කි. එය උෂ්ණත්වමානයේ දක්වන්න', 'A cold day at the freezing point, 0 °C'), L('බිංදුව ධන ද නොවේ, සෘණ ද නොවේ', 'Zero is neither positive nor negative')),
      set(-10, '❄️', L(`අයිස්වලින් පිරුණු, දැඩි සීතල දිනයක උෂ්ණත්වය ${num(-10)} °C කි. එය උෂ්ණත්වමානයේ දක්වන්න`, `A very cold day with heavy snow, ${num(-10)} °C`), L('බිංදුවට වඩා 10ක් පහළින්. මෙය සෘණ සංඛ්‍යාවකි!', '10 below zero. This is a negative number!')),
    ],
  },
  {
    id: '2', page: '58-59', scene: 'sea', from: -200, to: 100, step: 50, every: 50, start: 50,
    tasks: [
      set(0, '🌊', L('මුහුදු මට්ටමේ ස්ථානයට 0 ලකුණු කරන්න', 'Mark 0 at sea level'), L('මුහුදු මට්ටම බිංදුව ලෙස ගැනේ', 'Sea level is zero'), L('මුහුදු මට්ටම', 'Sea level')),
      set(100, '🏔️', L('අයිස් කන්දේ මුදුන ඇත්තේ මුහුදු මට්ටමේ සිට මීටර 100ක් ඉහළින් ය. එම ස්ථානය ලකුණු කරන්න', 'The peak of the iceberg is 100 m above sea level'), L('මුහුදු මට්ටමට ඉහළ අගයන් ධන වේ', 'What is above is positive')),
      set(-200, '🧊', L('අයිස් කන්දේ පතුල ඇත්තේ මුහුදු මට්ටමේ සිට මීටර 200ක් පහළින් ය. එම ස්ථානය ලකුණු කරන්න', 'The bottom of the iceberg is 200 m below sea level'), L(`මුහුදු මට්ටමට පහළ අගයන් සෘණ වේ. එබැවින් එය ${num(-200)} වේ`, `What is below is negative, so it is ${num(-200)}`)),
      { kind: 'ask', text: L('අයිස් කන්දේ වැඩි කොටස ඇත්තේ කොතැන ද?', 'Where is the bigger section of the iceberg?'), options: [L('මුහුදු මට්ටමට ඉහළින්', 'Above sea level'), L('මුහුදු මට්ටමට පහළින්', 'Below sea level')], right: L('මුහුදු මට්ටමට පහළින්', 'Below sea level'), hint: L('100 සහ 200 අතරින් වැඩි අගය කුමක් ද?', 'Which is more, 100 or 200?') },
    ],
  },
  {
    id: '3', page: '59', scene: 'canal', from: -5, to: 6, step: 1, every: 1, start: -2,
    tasks: [
      { kind: 'read', to: -2, name: L('1 රූපය', 'Picture 1'), text: L('1 රූපයේ වාන් ඇළේ ජල මට්ටම කීය ද?', 'Picture 1: what is the water level in the spillway?'), options: [2, 0, -2], done: L(`ජල මට්ටම ඇත්තේ බිංදුවට පහළින් ය. එබැවින් එය ${num(-2)} වේ`, `The water is below zero, so it is ${num(-2)}`) },
      { kind: 'read', to: 0, name: L('2 රූපය', 'Picture 2'), text: L('2 රූපයේ වාන් ඇළේ ජල මට්ටම කීය ද?', 'Picture 2: what is the water level now?'), options: [-1, 0, 1], done: L('ජල මට්ටම හරියට ම බිංදුවේ ඇත', 'The water is exactly at zero') },
      { kind: 'read', to: 3, name: L('3 රූපය', 'Picture 3'), text: L('3 රූපයේ වාන් ඇළේ ජල මට්ටම කීය ද?', 'Picture 3: what is the water level now?'), options: [-3, 3, 5], done: L('ජල මට්ටම ඇත්තේ බිංදුවට ඉහළින් ය. එබැවින් එය 3 වේ', 'The water is above zero, so it is 3') },
      { kind: 'ask', text: L('ජල මට්ටම ඉහළ ම අගයක් ගන්නේ කුමන රූපයේ ද?', 'In which picture was the water level the highest?'), options: [L('1 රූපය', 'Picture 1'), L('2 රූපය', 'Picture 2'), L('3 රූපය', 'Picture 3')], right: L('3 රූපය', 'Picture 3'), hint: L(`${num(-2)}, 0, 3 අතරින් විශාල ම සංඛ්‍යාව කුමක් ද?`, `${num(-2)}, 0, 3. Which is the largest?`) },
    ],
  },
  {
    id: '4', page: '64-65', scene: 'heat', from: -20, to: 30, step: 1, every: 5, start: 15,
    tasks: [
      set(-12, '⛄', L(`රුසියාවේ මොස්කව් නගරයේ උෂ්ණත්වය ${num(-12)} °C කි. එය උෂ්ණත්වමානයේ දක්වන්න`, `Moscow in Russia, ${num(-12)} °C`), L('බිංදුවට වඩා 12ක් පහළින්', '12 below zero'), L('මොස්කව්', 'Moscow')),
      set(5, '🗼', L('ජපානයේ ටෝකියෝ නගරයේ උෂ්ණත්වය 5 °C කි. එය උෂ්ණත්වමානයේ දක්වන්න', 'Tokyo in Japan, 5 °C'), L('බිංදුවට වඩා 5ක් ඉහළින්', '5 above zero'), L('ටෝකියෝ', 'Tokyo')),
      set(-3, '🎡', L(`එංගලන්තයේ ලන්ඩන් නගරයේ උෂ්ණත්වය ${num(-3)} °C කි. එය උෂ්ණත්වමානයේ දක්වන්න`, `London in England, ${num(-3)} °C`), L('බිංදුවට වඩා 3ක් පහළින්', '3 below zero'), L('ලන්ඩන්', 'London')),
      set(27, '🌴', L('ශ්‍රී ලංකාවේ යාපනය නගරයේ උෂ්ණත්වය 27 °C කි. එය උෂ්ණත්වමානයේ දක්වන්න', 'Jaffna in Sri Lanka, 27 °C'), L('බිංදුවට වඩා 27ක් ඉහළින්', 'Jaffna is hot'), L('යාපනය', 'Jaffna')),
      { kind: 'ask', text: L('අඩු ම උෂ්ණත්වය ඇති නගරය කුමක් ද?', 'Which city recorded the lowest temperature?'), options: [L('ටෝකියෝ', 'Tokyo'), L('ලන්ඩන්', 'London'), L('මොස්කව්', 'Moscow')], right: L('මොස්කව්', 'Moscow'), hint: L('උෂ්ණත්වමානයේ පහළින් ම ඇති උෂ්ණත්වය කුමක් ද?', 'Which temperature was the lowest down?') },
      { kind: 'ask', text: L('වැඩි ම උෂ්ණත්වය ඇති නගරය කුමක් ද?', 'Which city recorded the highest temperature?'), options: [L('ටෝකියෝ', 'Tokyo'), L('යාපනය', 'Jaffna'), L('ලන්ඩන්', 'London')], right: L('යාපනය', 'Jaffna'), hint: L('උෂ්ණත්වමානයේ ඉහළින් ම ඇති උෂ්ණත්වය කුමක් ද?', 'Which temperature was the highest up?') },
      { kind: 'ask', text: L(`මොස්කව් නගරයේ උෂ්ණත්වය (${num(-12)}), ටෝකියෝ නගරයේ උෂ්ණත්වයට (5) වඩා ඒකක කීයකින් අඩු ද?`, `By how many units is the temperature in Moscow (${num(-12)}) less than in Tokyo (5)?`), options: ['7', '12', '17'], right: '17', hint: L(`${num(-12)} සිට 0ට ඒකක 12කි. 0 සිට 5ට ඒකක 5කි`, `From ${num(-12)} to 0 is 12. From 0 to 5 is 5`) },
      { kind: 'ask', text: L('උෂ්ණත්ව අතර වෙනස වැඩි වන්නේ කුමන නගර දෙකේ ද?', 'Which two cities have the bigger difference in temperature?'), options: [L('ටෝකියෝ, මොස්කව්', 'Tokyo and Moscow'), L('ටෝකියෝ, යාපනය', 'Tokyo and Jaffna')], right: L('ටෝකියෝ, යාපනය', 'Tokyo and Jaffna'), hint: L(`එක් වෙනසක් 17කි. 5 සිට 27ට ඒකක කීය ද?`, 'One difference is 17. How much is it from 5 to 27?') },
    ],
  },
]

export const levelsOf = (gauge: Gauge) => marksOf(gauge)
