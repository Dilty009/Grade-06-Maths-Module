import { L } from '../../lang'
export type VegetableKind = 'carrot' | 'leek' | 'bean' | 'cauliflower' | 'beetroot' | 'redCabbage'
export interface Vegetable { name: string; kind: VegetableKind; kg: number; paid: number }
export interface Poster { id: string; goods: Vegetable[] }

// The bill of activity 1 in the pupils' textbook, p. 43, which becomes a poster with the price of 250 g.
export const BILL: Vegetable[] = [
  { name: L('කැරට්', 'Carrot'), kind: 'carrot', kg: 35, paid: 23100 },
  { name: L('ලීක්ස්', 'Leeks'), kind: 'leek', kg: 28, paid: 6720 },
  { name: L('බෝංචි', 'Beans'), kind: 'bean', kg: 25, paid: 7500 },
  { name: L('ගෝවා මල්', 'Cauliflower'), kind: 'cauliflower', kg: 15, paid: 14700 },
  { name: L('බීට්රූට්', 'Beetroot'), kind: 'beetroot', kg: 22, paid: 10560 },
  { name: L('රතු ගෝවා', 'Red cabbage'), kind: 'redCabbage', kg: 8, paid: 24960 },
]
/** The bill in two halves. The second poster shows all of it. */
export const POSTERS: Poster[] = [{ id: '1', goods: BILL.slice(0, 3) }, { id: '2', goods: BILL.slice(3) }]
export const kiloPrice = (v: Vegetable) => v.paid / v.kg
export const quarterPrice = (v: Vegetable) => kiloPrice(v) / 4
