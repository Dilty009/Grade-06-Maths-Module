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
  { id: 'place-value', title: 'ස්ථානීය අගය', module: 'සංඛ්‍යා I', open: true },
  { id: 'operations', title: 'සංඛ්‍යා සහ ගණිත කර්ම', module: 'සංඛ්‍යා I', open: true },
  { id: 'number-line', title: 'සංඛ්‍යා රේඛාව', module: 'සංඛ්‍යා I', open: false },
  { id: 'angles', title: 'කෝණ', module: 'ජ්‍යාමිතිය සහ මිනුම්', open: false },
  { id: 'time', title: 'කාලය', module: 'ජ්‍යාමිතිය සහ මිනුම්', open: false },
  { id: 'estimation', title: 'නිමානය හා වටැයීම', module: 'සංඛ්‍යා II', open: false },
  { id: 'factors', title: 'සාධක හා ගුණාකාර', module: 'සංඛ්‍යා II', open: false },
  { id: 'number-types', title: 'සංඛ්‍යා වර්ග හා රටා', module: 'සංඛ්‍යා II', open: false },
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

/** Finished activities and the parts that earn stars. */
export const ACTIVITIES = [
  { id: PLACE_VALUE_CARDS, lesson: 'place-value', title: 'කාඩ්පත්', parts: CARD_SETS.map((s) => ({ id: s.id, label: s.id })) },
  { id: PLACE_VALUE_MONEY, lesson: 'place-value', title: 'මුදල්', parts: PURSES.map((p) => ({ id: p.id, label: p.owner })) },
  { id: PLACE_VALUE_DIGITS, lesson: 'place-value', title: 'ඉලක්කම් 5', parts: MISSIONS.map((m) => ({ id: m.id, label: m.id })) },
  { id: PLACE_VALUE_ZONES, lesson: 'place-value', title: 'දුම්රිය', parts: CARGOES.map((c) => ({ id: c.id, label: c.id })) },
  { id: PLACE_VALUE_GRID, lesson: 'place-value', title: 'තරඟය', parts: RACES.map((r) => ({ id: r.id, label: r.id })) },
  { id: ADDING, lesson: 'operations', title: 'එකතු කිරීම', parts: ADDITIONS.map((j) => ({ id: j.id, label: j.id })) },
  { id: SUBTRACTING, lesson: 'operations', title: 'අඩු කිරීම', parts: SUBTRACTIONS.map((j) => ({ id: j.id, label: j.id })) },
  { id: MULTIPLYING, lesson: 'operations', title: 'ගුණ කිරීම', parts: FIELDS.map((p) => ({ id: p.id, label: p.id })) },
  { id: SHIFTING, lesson: 'operations', title: '×10 ÷10', parts: MACHINES.map((p) => ({ id: p.id, label: p.id })) },
  { id: DIVIDING, lesson: 'operations', title: 'බෙදීම', parts: SHARINGS.map((p) => ({ id: p.id, label: p.id })) },
  { id: SELLING, lesson: 'operations', title: 'පෝස්ටරය', parts: POSTERS.map((p) => ({ id: p.id, label: p.id })) },
]
