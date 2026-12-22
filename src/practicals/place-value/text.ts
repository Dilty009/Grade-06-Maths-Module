import type { Place } from './logic'

export const PLACE_NAME: Record<Place, string> = {
  hundreds: 'සියස්ථානය',
  tens: 'දහයස්ථානය',
  ones: 'එකස්ථානය',
}
export const AT_PLACE: Record<Place, string> = {
  hundreds: 'සියස්ථානයේ',
  tens: 'දහයස්ථානයේ',
  ones: 'එකස්ථානයේ',
}
export const PLACE_COLOUR: Record<Place, string> = {
  hundreds: '#2f9e5b',
  tens: '#d9412f',
  ones: '#2f73d0',
}
export const WRONG_PLACE: Record<Place, string> = {
  hundreds: 'කොළ කාඩ්පත යන්නේ සියස්ථානයට',
  tens: 'රතු කාඩ්පත යන්නේ දහයස්ථානයට',
  ones: 'නිල් කාඩ්පත යන්නේ එකස්ථානයට',
}
