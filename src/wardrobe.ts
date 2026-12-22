/** What a child can wear, and how many stars each thing takes. Stars are only counted, never spent. */
export interface Item {
  id: string
  name: string
  /** A picture of it: an emoji, or a colour. */
  icon: string
  /** Stars needed. Without a number it is there from the start. */
  stars?: number
  /** Comes from the treasure chest of this lesson's island, and in no other way. */
  lesson?: string
}
export type Slot = 'body' | 'skin' | 'hair' | 'tint' | 'outfit' | 'shoes' | 'hat' | 'glasses' | 'back' | 'friend' | 'hold' | 'wrist'
/** The child's own figure. Anything not chosen takes the first item, or the usual one for that body. */
export type Character = { body: 'girl' | 'boy' } & Partial<Record<Exclude<Slot, 'body'>, string>>

/** In their school clothes, for friends and for the choice at the start. */
export const GIRL: Character = { body: 'girl' }
export const BOY: Character = { body: 'boy' }

const NONE = (name: string): Item => ({ id: 'none', name, icon: '∅' })
export const SLOTS: { slot: Slot; name: string; icon: string; items: Item[] }[] = [
  { slot: 'outfit', name: 'ඇඳුම', icon: '👕', items: [
    { id: 'uniform', name: 'පාසල් ඇඳුම', icon: '🏫' }, { id: 'tee', name: 'ටී ෂර්ට්', icon: '👕' }, { id: 'sport', name: 'ක්‍රිකට් ඇඳුම', icon: '🏏', stars: 15 }, { id: 'festive', name: 'අවුරුදු ඇඳුම', icon: '🪔', stars: 45 },
    { id: 'science', name: 'විද්‍යාඥ කබාය', icon: '🔬', stars: 90 }, { id: 'hero', name: 'සුපිරි වීර ඇඳුම', icon: '🦸', stars: 150 }, { id: 'space', name: 'අභ්‍යවකාශ ඇඳුම', icon: '🚀', stars: 220 }, { id: 'royal', name: 'රාජකීය ඇඳුම', icon: '✨', stars: 320 },
  ] },
  { slot: 'hat', name: 'හිසට', icon: '🧢', items: [
    NONE('මුකුත් නැහැ'), { id: 'cap', name: 'තොප්පිය', icon: '🧢', stars: 5 }, { id: 'flowers', name: 'මල් වළල්ල', icon: '🌸', stars: 25 }, { id: 'party', name: 'උත්සව තොප්පිය', icon: '🥳', stars: 60 },
    { id: 'graduate', name: 'උපාධි තොප්පිය', icon: '🎓', stars: 180 }, { id: 'crown', name: 'ඔටුන්න', icon: '👑', stars: 280 },
    { id: 'farmer', name: 'ගොවි තොප්පිය', icon: '👒', lesson: 'operations' }, { id: 'bulbs', name: 'බල්බ වැල', icon: '💡', lesson: 'factors' },
  ] },
  { slot: 'glasses', name: 'කණ්ණාඩි', icon: '👓', items: [
    NONE('මුකුත් නැහැ'), { id: 'round', name: 'කණ්ණාඩි', icon: '👓' }, { id: 'sun', name: 'අව් කණ්ණාඩි', icon: '🕶️', stars: 10 }, { id: 'star', name: 'තරු කණ්ණාඩි', icon: '🤩', stars: 75 },
  ] },
  { slot: 'back', name: 'පිටට', icon: '🎒', items: [
    { id: 'orange', name: 'තැඹිලි බෑග් එක', icon: '#ff8a3c' }, { id: 'teal', name: 'නිල් බෑග් එක', icon: '#19a7b8' }, NONE('මුකුත් නැහැ'), { id: 'cape', name: 'රතු සළුව', icon: '🦸', stars: 35 },
    { id: 'wings', name: 'සමනල තටු', icon: '🦋', stars: 120 }, { id: 'jet', name: 'රොකට් බෑග් එක', icon: '🚀', stars: 250 }, { id: 'blocks', name: 'කැට බෑග් එක', icon: '🧊', lesson: 'place-value' },
  ] },
  { slot: 'friend', name: 'යාළුවා', icon: '🐾', items: [NONE('මුකුත් නැහැ'), { id: 'frog', name: 'පොකුණේ ගෙම්බා', icon: '🐸', lesson: 'number-line' }, { id: 'chick', name: 'කුකුල් පැටියා', icon: '🐥', lesson: 'number-types' }] },
  { slot: 'hold', name: 'අතට', icon: '✋🏽', items: [NONE('මුකුත් නැහැ'), { id: 'protractor', name: 'රන් කෝණමානය', icon: '📐', lesson: 'angles' }, { id: 'umbrella', name: 'දේදුනු කුඩය', icon: '☂️', lesson: 'estimation' }] },
  { slot: 'wrist', name: 'මැණික් කටුවට', icon: '⌚', items: [NONE('මුකුත් නැහැ'), { id: 'watch', name: 'දිලිසෙන අත් ඔරලෝසුව', icon: '⌚', lesson: 'time' }] },
  { slot: 'shoes', name: 'සපත්තු', icon: '👟', items: [
    { id: 'black', name: 'කළු', icon: '#23262e' }, { id: 'white', name: 'සුදු', icon: '#f3f1ea' }, { id: 'red', name: 'රතු', icon: '#e0403f', stars: 20 }, { id: 'blue', name: 'නිල්', icon: '#2f73d0', stars: 50 }, { id: 'gold', name: 'රන්', icon: '#ffc52e', stars: 200 },
  ] },
  { slot: 'hair', name: 'කොණ්ඩය', icon: '💇', items: [
    { id: 'plaits', name: 'කරල් දෙක', icon: '🎀' }, { id: 'short', name: 'කොට', icon: '👦' }, { id: 'bob', name: 'බොබ්', icon: '👧' }, { id: 'tail', name: 'පෝනි ටේල්', icon: '🐴' }, { id: 'bun', name: 'කොණ්ඩේ බැඳලා', icon: '🧶' }, { id: 'curly', name: 'රැලි', icon: '🌀' }, { id: 'scarf', name: 'හිස් වැස්ම', icon: '🧕' },
  ] },
  { slot: 'tint', name: 'කොණ්ඩේ පාට', icon: '🎨', items: [
    { id: '#221a1c', name: 'කළු', icon: '#221a1c' }, { id: '#4a2c20', name: 'දුඹුරු', icon: '#4a2c20' }, { id: '#7a4526', name: 'ලා දුඹුරු', icon: '#7a4526' }, { id: '#2f5bd0', name: 'නිල්', icon: '#2f5bd0', stars: 100 }, { id: '#e0479a', name: 'රෝස', icon: '#e0479a', stars: 135 }, { id: '#7b3fd0', name: 'දම්', icon: '#7b3fd0', stars: 165 },
  ] },
  { slot: 'skin', name: 'සමේ පාට', icon: '🖐🏽', items: ['#c98d5f', '#e3b08a', '#b0744a', '#8f5a38', '#6d432b'].map((c, i) => ({ id: c, name: `පාට ${i + 1}`, icon: c })) },
  { slot: 'body', name: 'ළමයා', icon: '🧒', items: [{ id: 'girl', name: 'ගැහැණු ළමයා', icon: '👧🏽' }, { id: 'boy', name: 'පිරිමි ළමයා', icon: '👦🏽' }] },
]
export const itemsOf = (slot: Slot) => SLOTS.find((s) => s.slot === slot)!.items

export type Look = Record<Slot, string> & { body: 'girl' | 'boy' }
/** Everything the figure wears, with the gaps filled in. */
export function lookOf(character: Character): Look {
  const usual: Partial<Record<Slot, string>> = character.body === 'boy' ? { hair: 'short', back: 'teal' } : {}
  const look = Object.fromEntries(SLOTS.map(({ slot, items }) => {
    const id = character[slot] ?? usual[slot]
    return [slot, items.some((i) => i.id === id) ? id : items[0].id]
  })) as Look
  return look
}
export const wear = (character: Character, slot: Slot, id: string): Character =>
  // Another body starts with its own usual hair and bag, unless the child has picked some.
  slot === 'body' ? { ...character, body: id as Character['body'] } : { ...character, [slot]: id }

/** `finished` holds the lessons that are completely done. */
export const isOpen = (item: Item, stars: number, finished: string[] = []) => (item.lesson ? finished.includes(item.lesson) : (item.stars ?? 0) <= stars)
/** What is in the chest of a lesson's island. */
export function treasureIn(lesson: string) {
  for (const { slot, items } of SLOTS) {
    const item = items.find((i) => i.lesson === lesson)
    if (item) return { slot, item }
  }
  return null
}
const PRIZES = SLOTS.flatMap((s) => s.items).filter((i) => i.stars).sort((a, b) => a.stars! - b.stars!)
/** What opened between two counts of stars. */
export const opened = (from: number, to: number) => PRIZES.filter((i) => i.stars! > from && i.stars! <= to)
export const nextPrize = (stars: number) => PRIZES.find((i) => i.stars! > stars)
