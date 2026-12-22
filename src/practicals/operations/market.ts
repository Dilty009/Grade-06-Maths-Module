export interface Vegetable { name: string; picture: string; shape: number; kg: number; paid: number }
export interface Poster { id: string; goods: Vegetable[] }

// Activity 1 of the student book, p. 43: from a bill to a poster with the price of 250 g. The prices are our own.
export const POSTERS: Poster[] = [
  {
    id: '1', goods: [
      { name: 'කැරට්', picture: '🥕', shape: 0, kg: 12, paid: 4800 },
      { name: 'තක්කාලි', picture: '🍅', shape: 1, kg: 15, paid: 3600 },
      { name: 'ගෝවා', picture: '🥬', shape: 2, kg: 8, paid: 2560 },
      { name: 'වට්ටක්කා', picture: '🎃', shape: 3, kg: 25, paid: 4000 },
    ],
  },
  {
    id: '2', goods: [
      { name: 'වම්බටු', picture: '🍆', shape: 4, kg: 18, paid: 5040 },
      { name: 'අල', picture: '🥔', shape: 5, kg: 35, paid: 7000 },
      { name: 'බඩඉරිඟු', picture: '🌽', shape: 6, kg: 14, paid: 5040 },
      { name: 'පිපිඤ්ඤා', picture: '🥒', shape: 7, kg: 24, paid: 2880 },
    ],
  },
]
export const kiloPrice = (v: Vegetable) => v.paid / v.kg
export const quarterPrice = (v: Vegetable) => kiloPrice(v) / 4
