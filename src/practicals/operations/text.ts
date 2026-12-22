import { L } from '../../lang'
import { AT_PLACES } from '../place-value/zones'

/** The columns, from the right, in the colours the book writes its answers in. */
export const COLUMN_COLOUR = ['#d8343c', '#2b4fa8', '#c2257f', '#2f9e3f', '#1f9cc4', '#e07a10']
export const placeName = (place: number) => L(AT_PLACES[place].slice(0, -1), AT_PLACES[place])
