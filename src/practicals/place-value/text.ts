import { L } from '../../lang'
import type { Place } from './logic'

export const PLACE_NAME: Record<Place, string> = {
  hundreds: L('සියස්ථානය', 'hundreds place'),
  tens: L('දහයස්ථානය', 'tens place'),
  ones: L('එකස්ථානය', 'ones place'),
}
export const AT_PLACE: Record<Place, string> = {
  hundreds: L('සියස්ථානයේ', 'hundreds place'),
  tens: L('දහයස්ථානයේ', 'tens place'),
  ones: L('එකස්ථානයේ', 'ones place'),
}
export const PLACE_COLOUR: Record<Place, string> = {
  hundreds: '#2f9e5b',
  tens: '#d9412f',
  ones: '#2f73d0',
}
export const WRONG_PLACE: Record<Place, string> = {
  hundreds: L('කොළ කාඩ්පත තැබිය යුත්තේ සියස්ථානයේ ය', 'The green card goes in the hundreds place'),
  tens: L('රතු කාඩ්පත තැබිය යුත්තේ දහයස්ථානයේ ය', 'The red card goes in the tens place'),
  ones: L('නිල් කාඩ්පත තැබිය යුත්තේ එකස්ථානයේ ය', 'The blue card goes in the ones place'),
}

export const MONEY_NAME = { thousands: L('දහස්ථානය', 'thousands place'), ...PLACE_NAME }
export const MONEY_COLOUR = { thousands: '#7a4fb5', ...PLACE_COLOUR }
/** "3 tens", as in: Rs. 20 is 2 tens. */
export const PARTS_OF = { thousands: L('දහසේ', 'thousands'), hundreds: L('සියයේ', 'hundreds'), tens: L('දහයේ', 'tens'), ones: L('එකේ', 'ones') }
export const MONEY_AT = { thousands: L('දහස්ථානයේ', 'thousands place'), ...AT_PLACE }
