import { L } from '../lang'
import { CONVERSIONS } from './time/convert'
import { MULTIPLES, RIDDLES, SHARES, SIXES, THREES, TRAYS, TWOS } from './factors/levels'
import { EGGS, ODD_EVEN, PATTERNS, PRIMES, SHAPES } from './number-types/levels'
import { SIGHTS } from './rounding/estimates'
import { HUNDREDS, TENS } from './rounding/numbers'
import { TIME_DIFFERENCES, TIME_SUMS } from './time/sums'
import { CHECKS, DOT_GAMES, FLAKES, HUNTS, NAMINGS } from './angles/figures'
import { CLINIC_LEVELS } from './number-line/bmi'
import { FEASTS } from './number-line/croc'
import { GAUGES } from './number-line/heat'
import { DEEP_PONDS, GAPS, PONDS } from './number-line/line'
import { FIELDS } from './operations/field'
import { ADDITIONS, SUBTRACTIONS } from './operations/harvest'
import { POSTERS } from './operations/market'
import { SHARINGS } from './operations/share'
import { MACHINES } from './operations/shift'
import { CARD_SETS } from './place-value/logic'
import { MISSIONS } from './place-value/missions'
import { RACES } from './place-value/grid'
import { PURSES } from './place-value/money'
import { CARGOES } from './place-value/zones'

// Lessons in the order of the student book, first term.
export const LESSONS = [
  { id: 'place-value', title: L('ස්ථානීය අගය', 'Place Value'), module: L('සංඛ්‍යා I', 'Numbers I'), open: true },
  { id: 'operations', title: L('සංඛ්‍යා සහ ගණිත කර්ම', 'Numbers and Mathematical Operations'), module: L('සංඛ්‍යා I', 'Numbers I'), open: true },
  { id: 'number-line', title: L('සංඛ්‍යා රේඛාව', 'Number Line'), module: L('සංඛ්‍යා I', 'Numbers I'), open: true },
  { id: 'angles', title: L('කෝණ', 'Angles'), module: L('ජ්‍යාමිතිය සහ මිනුම්', 'Geometry and Measurements'), open: true },
  { id: 'time', title: L('කාලය', 'Time'), module: L('ජ්‍යාමිතිය සහ මිනුම්', 'Geometry and Measurements'), open: true },
  { id: 'estimation', title: L('නිමානය හා වටැයීම', 'Estimation and Rounding Off'), module: L('සංඛ්‍යා II', 'Numbers II'), open: true },
  { id: 'factors', title: L('සාධක හා ගුණාකාර', 'Factors and Multiples'), module: L('සංඛ්‍යා II', 'Numbers II'), open: true },
  { id: 'number-types', title: L('සංඛ්‍යා වර්ග හා රටා', 'Types of Numbers and Number Patterns'), module: L('සංඛ්‍යා II', 'Numbers II'), open: true },
]

export const PLACE_VALUE_CARDS = 'place-value-cards'
export const PLACE_VALUE_MONEY = 'place-value-money'
export const PLACE_VALUE_DIGITS = 'place-value-digits'
export const PLACE_VALUE_ZONES = 'place-value-zones'
export const PLACE_VALUE_GRID = 'place-value-grid'
export const ADDING = 'operations-add'
export const SUBTRACTING = 'operations-subtract'
export const MULTIPLYING = 'operations-multiply'
export const SHIFTING = 'operations-shift'
export const DIVIDING = 'operations-divide'
export const SELLING = 'operations-poster'
export const FROG = 'number-line-frog'
export const GAUGE = 'number-line-gauge'
export const FROG_BELOW = 'number-line-negatives'
export const COMPARING = 'number-line-compare'
export const BETWEEN = 'number-line-between'
export const CLINIC = 'number-line-clinic'
export const ANGLE_TURN = 'angles-turn'
export const ANGLE_PICK = 'angles-pick'
export const ANGLE_CORNER = 'angles-corner'
export const ANGLE_THINGS = 'angles-things'
export const ANGLE_DOTS = 'angles-dots'
export const ANGLE_TAPE = 'angles-tape'
export const ANGLE_FLAKE = 'angles-flake'
export const ANGLE_NAMES = 'angles-names'
export const ANGLE_DANCER = 'angles-dancer'
export const TIME_CLOCK = 'time-clock'
export const TIME_GLASS = 'time-glass'
export const TIME_DAY = 'time-day'
export const TIME_DATE = 'time-date'
export const TIME_ELAPSED = 'time-elapsed'
export const TIME_ADD = 'time-add'
export const TIME_SUBTRACT = 'time-subtract'
export const ESTIMATE_SEEDS = 'estimate-seeds'
export const ESTIMATE_SIGHTS = 'estimate-sights'
export const ROUND_RAIN = 'round-rain'
export const ROUND_TENS = 'round-tens'
export const ROUND_HUNDREDS = 'round-hundreds'
export const FACTOR_TRAYS = 'factor-trays'
export const FACTOR_SHARE = 'factor-share'
export const MULTIPLES_ID = 'multiples'
export const DIVIDE_TWO = 'divide-two'
export const DIVIDE_THREE = 'divide-three'
export const DIVIDE_SIX = 'divide-six'
export const FACTOR_RIDDLES = 'factor-riddles'
export const KIND_ODD = 'odd-even'
export const KIND_PRIME = 'primes'
export const KIND_SHAPE = 'shape-numbers'
export const PATTERN = 'patterns'

/** Finished activities and the parts that earn stars. */
export const ACTIVITIES = [
  { id: PLACE_VALUE_CARDS, lesson: 'place-value', title: L('කාඩ්පත්', 'Cards'), parts: CARD_SETS.map((s) => ({ id: s.id, label: s.id })) },
  { id: PLACE_VALUE_MONEY, lesson: 'place-value', title: L('මුදල්', 'Money'), parts: PURSES.map((p) => ({ id: p.id, label: p.owner })) },
  { id: PLACE_VALUE_DIGITS, lesson: 'place-value', title: L('ඉලක්කම් 5', '5 digits'), parts: MISSIONS.map((m) => ({ id: m.id, label: m.id })) },
  { id: PLACE_VALUE_ZONES, lesson: 'place-value', title: L('දුම්රිය', 'Train'), parts: CARGOES.map((c) => ({ id: c.id, label: c.id })) },
  { id: PLACE_VALUE_GRID, lesson: 'place-value', title: L('තරඟය', 'Race'), parts: RACES.map((r) => ({ id: r.id, label: r.id })) },
  { id: ADDING, lesson: 'operations', title: L('එකතු කිරීම', 'Addition'), parts: ADDITIONS.map((j) => ({ id: j.id, label: j.id })) },
  { id: SUBTRACTING, lesson: 'operations', title: L('අඩු කිරීම', 'Subtraction'), parts: SUBTRACTIONS.map((j) => ({ id: j.id, label: j.id })) },
  { id: MULTIPLYING, lesson: 'operations', title: L('ගුණ කිරීම', 'Multiplication'), parts: FIELDS.map((p) => ({ id: p.id, label: p.id })) },
  { id: SHIFTING, lesson: 'operations', title: '×10 ÷10', parts: MACHINES.map((p) => ({ id: p.id, label: p.id })) },
  { id: DIVIDING, lesson: 'operations', title: L('බෙදීම', 'Division'), parts: SHARINGS.map((p) => ({ id: p.id, label: p.id })) },
  { id: SELLING, lesson: 'operations', title: L('පෝස්ටරය', 'Poster'), parts: POSTERS.map((p) => ({ id: p.id, label: p.id })) },
  { id: FROG, lesson: 'number-line', title: L('ගෙම්බා', 'Frog'), parts: PONDS.map((p) => ({ id: p.id, label: p.id })) },
  { id: GAUGE, lesson: 'number-line', title: L('උෂ්ණත්වය', 'Temperature'), parts: GAUGES.map((p) => ({ id: p.id, label: p.id })) },
  { id: FROG_BELOW, lesson: 'number-line', title: L('සෘණ සංඛ්‍යා', 'Negative numbers'), parts: DEEP_PONDS.map((p) => ({ id: p.id, label: p.id })) },
  { id: COMPARING, lesson: 'number-line', title: L('සංසන්දනය', 'Comparing'), parts: FEASTS.map((p) => ({ id: p.id, label: p.id })) },
  { id: BETWEEN, lesson: 'number-line', title: L('අතර නිඛිල', 'Integers between'), parts: GAPS.map((p) => ({ id: p.id, label: p.id })) },
  { id: CLINIC, lesson: 'number-line', title: L('සෞඛ්‍ය සායනය', 'Health clinic'), parts: CLINIC_LEVELS.map((p) => ({ id: p.id, label: p.id })) },
  { id: ANGLE_TURN, lesson: 'angles', title: L('ඔරලෝසුව, දොර', 'Clock and door'), parts: ['1', '2'].map((id) => ({ id, label: id })) },
  { id: ANGLE_PICK, lesson: 'angles', title: L('කෝණයක් ද', 'Angle or not'), parts: ['1', '2'].map((id) => ({ id, label: id })) },
  { id: ANGLE_CORNER, lesson: 'angles', title: L('කඩදාසි මුල්ල', 'Paper corner'), parts: CHECKS.map((p) => ({ id: p.id, label: p.id })) },
  { id: ANGLE_THINGS, lesson: 'angles', title: L('අවට කෝණ', 'Angles around us'), parts: HUNTS.map((p) => ({ id: p.id, label: p.id })) },
  { id: ANGLE_DOTS, lesson: 'angles', title: L('තිත් කොටුව', 'Nine dots'), parts: DOT_GAMES.map((p) => ({ id: p.id, label: p.id })) },
  { id: ANGLE_TAPE, lesson: 'angles', title: L('පටි', 'Tape'), parts: [{ id: '1', label: '1' }] },
  { id: ANGLE_FLAKE, lesson: 'angles', title: L('හිම පියලි', 'Snowflakes'), parts: FLAKES.map((p) => ({ id: p.id, label: p.id })) },
  { id: ANGLE_NAMES, lesson: 'angles', title: L('නම් කිරීම', 'Naming'), parts: NAMINGS.map((p) => ({ id: p.id, label: p.id })) },
  { id: ANGLE_DANCER, lesson: 'angles', title: L('නටන රූපය', 'Dancer'), parts: [{ id: '1', label: '1' }] },
  { id: TIME_CLOCK, lesson: 'time', title: L('ඔරලෝසුව', 'Clock'), parts: ['1', '2', '3'].map((id) => ({ id, label: id })) },
  { id: TIME_GLASS, lesson: 'time', title: L('පැය වීදුරු', 'Hourglasses'), parts: CONVERSIONS.map((p) => ({ id: p.id, label: p.id })) },
  { id: TIME_DAY, lesson: 'time', title: L('දවස', 'Day'), parts: ['1', '2', '3'].map((id) => ({ id, label: id })) },
  { id: TIME_DATE, lesson: 'time', title: L('දිනය', 'Date'), parts: [{ id: '1', label: '1' }] },
  { id: TIME_ELAPSED, lesson: 'time', title: L('ගත වූ කාලය', 'Elapsed time'), parts: ['1', '2'].map((id) => ({ id, label: id })) },
  { id: TIME_ADD, lesson: 'time', title: L('කාලය +', 'Time +'), parts: TIME_SUMS.map((p) => ({ id: p.id, label: p.id })) },
  { id: TIME_SUBTRACT, lesson: 'time', title: L('කාලය −', 'Time −'), parts: TIME_DIFFERENCES.map((p) => ({ id: p.id, label: p.id })) },
  { id: ESTIMATE_SEEDS, lesson: 'estimation', title: L('බීජ', 'Seeds'), parts: [{ id: '1', label: '1' }] },
  { id: ESTIMATE_SIGHTS, lesson: 'estimation', title: L('නිමානය', 'Estimation'), parts: SIGHTS.map((p) => ({ id: p.id, label: p.id })) },
  { id: ROUND_RAIN, lesson: 'estimation', title: L('වැස්ස', 'Rain'), parts: [{ id: '1', label: '1' }] },
  { id: ROUND_TENS, lesson: 'estimation', title: L('ආසන්න 10', 'Nearest 10'), parts: TENS.map((p) => ({ id: p.id, label: p.id })) },
  { id: ROUND_HUNDREDS, lesson: 'estimation', title: L('ආසන්න 100', 'Nearest 100'), parts: HUNDREDS.map((p) => ({ id: p.id, label: p.id })) },
  { id: FACTOR_TRAYS, lesson: 'factors', title: L('තැටි', 'Trays'), parts: TRAYS.map((p) => ({ id: p.id, label: p.id })) },
  { id: FACTOR_SHARE, lesson: 'factors', title: L('බෙදමු', 'Sharing'), parts: SHARES.map((p) => ({ id: p.id, label: p.id })) },
  { id: MULTIPLES_ID, lesson: 'factors', title: L('ගුණාකාර', 'Multiples'), parts: MULTIPLES.map((p) => ({ id: p.id, label: p.id })) },
  { id: DIVIDE_TWO, lesson: 'factors', title: '2, 5, 10', parts: TWOS.map((p) => ({ id: p.id, label: p.id })) },
  { id: DIVIDE_THREE, lesson: 'factors', title: '3, 9', parts: THREES.map((p) => ({ id: p.id, label: p.id })) },
  { id: DIVIDE_SIX, lesson: 'factors', title: '4, 6', parts: SIXES.map((p) => ({ id: p.id, label: p.id })) },
  { id: FACTOR_RIDDLES, lesson: 'factors', title: L('ප්‍රහේලිකා', 'Riddles'), parts: RIDDLES.map((p) => ({ id: p.id, label: p.id })) },
  { id: KIND_ODD, lesson: 'number-types', title: L('ඔත්තේ, ඉරට්ට', 'Odd and even'), parts: ODD_EVEN.map((p) => ({ id: p.id, label: p.id })) },
  { id: KIND_PRIME, lesson: 'number-types', title: L('ප්‍රථමක', 'Primes'), parts: [EGGS, ...PRIMES].map((p) => ({ id: p.id, label: p.id })) },
  { id: KIND_SHAPE, lesson: 'number-types', title: L('හැඩ සංඛ්‍යා', 'Shape numbers'), parts: SHAPES.map((p) => ({ id: p.id, label: p.id })) },
  { id: PATTERN, lesson: 'number-types', title: L('රටා', 'Patterns'), parts: PATTERNS.map((p) => ({ id: p.id, label: p.id })) },
]
