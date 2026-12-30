import { L } from './lang'
/** What a child can wear, and how many stars each thing takes. Stars are only counted, never spent. */
export interface Item {
  id: string
  name: string
  /** A picture of it: an emoji, or a colour. */
  icon: string
  /** Stars needed. Without a number it is there from the start. */
  stars?: number
  /** Comes from the treasure chest of this lesson's island, and in no other way. `shell-3` is the gift of the turtle for three lit cells, and so on, and `final-world` the crown of the grand challenge. */
  lesson?: string
  /** Shown only to a girl, or only to a boy. Each has as many things to win, at the same stars. */
  only?: 'girl' | 'boy'
}
export type Slot = 'body' | 'skin' | 'hair' | 'tint' | 'outfit' | 'shoes' | 'hat' | 'glasses' | 'back' | 'friend' | 'hold' | 'wrist'
/** The child's own figure. Anything not chosen takes the first item, or the usual one for that body. */
export type Character = { body: 'girl' | 'boy' } & Partial<Record<Exclude<Slot, 'body'>, string>>

/** In their school clothes, for friends and for the choice at the start. */
export const GIRL: Character = { body: 'girl' }
export const BOY: Character = { body: 'boy' }

const NONE = (name: string): Item => ({ id: 'none', name, icon: '∅' })
export const SLOTS: { slot: Slot; name: string; icon: string; items: Item[] }[] = [
  { slot: 'outfit', name: L('ඇඳුම', 'Outfit'), icon: '👕', items: [
    { id: 'uniform', name: L('පාසල් ඇඳුම', 'School uniform'), icon: '🏫' }, { id: 'tee', name: L('ටී ෂර්ට්', 'T-shirt'), icon: '👕' }, { id: 'sport', name: L('ක්‍රිකට් ඇඳුම', 'Cricket kit'), icon: '🏏', stars: 15 }, { id: 'festive', name: L('අවුරුදු ඇඳුම', 'New Year outfit'), icon: '🪔', stars: 45 },
    { id: 'science', name: L('විද්‍යාඥ කබාය', 'Scientist\'s coat'), icon: '🔬', stars: 90 }, { id: 'hero', name: L('සුපිරි වීර ඇඳුම', 'Superhero suit'), icon: '🦸', stars: 150 }, { id: 'space', name: L('අභ්‍යවකාශ ඇඳුම', 'Space suit'), icon: '🚀', stars: 220 }, { id: 'royal', name: L('රාජකීය ඇඳුම', 'Royal robes'), icon: '✨', stars: 320 },
  ] },
  { slot: 'hat', name: L('හිසට', 'Head'), icon: '🧢', items: [
    NONE(L('කිසිවක් නැත', 'Nothing')), { id: 'cap', name: L('තොප්පිය', 'Cap'), icon: '🧢', stars: 5 }, { id: 'flowers', name: L('මල් වළල්ල', 'Flower crown'), icon: '🌸', stars: 25, only: 'girl' }, { id: 'pilot', name: L('ගුවන් නියමු තොප්පිය', 'Pilot\'s cap'), icon: '✈️', stars: 25, only: 'boy' }, { id: 'party', name: L('උත්සව තොප්පිය', 'Party hat'), icon: '🥳', stars: 60 },
    { id: 'graduate', name: L('උපාධි තොප්පිය', 'Graduation cap'), icon: '🎓', stars: 180 }, { id: 'crown', name: L('ඔටුන්න', 'Crown'), icon: '👑', stars: 280 },
    { id: 'farmer', name: L('ගොවි තොප්පිය', 'Farmer\'s hat'), icon: '🌾', lesson: 'operations' }, { id: 'bulbs', name: L('බල්බ වැල', 'String of bulbs'), icon: '💡', lesson: 'factors' }, { id: 'champion', name: L('ශූරයාගේ ඔටුන්න', 'Champion\'s crown'), icon: '👑', lesson: 'final-world' },
  ] },
  { slot: 'glasses', name: L('කණ්ණාඩි', 'Glasses'), icon: '👓', items: [
    NONE(L('කිසිවක් නැත', 'Nothing')), { id: 'round', name: L('කණ්ණාඩි', 'Glasses'), icon: '👓' }, { id: 'sun', name: L('අව් කණ්ණාඩි', 'Sunglasses'), icon: '🕶️', stars: 10 }, { id: 'star', name: L('තරු කණ්ණාඩි', 'Star glasses'), icon: '🤩', stars: 75, only: 'girl' }, { id: 'visor', name: L('අනාගත කණ්ණාඩි', 'Future visor'), icon: '🥽', stars: 75, only: 'boy' },
  ] },
  { slot: 'back', name: L('පිටට', 'Back'), icon: '🎒', items: [
    { id: 'orange', name: L('තැඹිලි බෑග් එක', 'Orange bag'), icon: '#ff8a3c' }, { id: 'teal', name: L('නිල් බෑග් එක', 'Blue bag'), icon: '#19a7b8' }, NONE(L('කිසිවක් නැත', 'Nothing')), { id: 'cape', name: L('රතු සළුව', 'Red cape'), icon: '🦸', stars: 35 },
    { id: 'wings', name: L('සමනල තටු', 'Butterfly wings'), icon: '🦋', stars: 120, only: 'girl' }, { id: 'eagle', name: L('රාජාලි තටු', 'Eagle wings'), icon: '🦅', stars: 120, only: 'boy' }, { id: 'jet', name: L('රොකට් බෑග් එක', 'Rocket pack'), icon: '🚀', stars: 250 }, { id: 'blocks', name: L('කැට බෑග් එක', 'Bag of blocks'), icon: '🧊', lesson: 'place-value' },
    { id: 'shell', name: L('කැස්බෑ කටුවේ බෑග් එක', 'Turtle-shell bag'), icon: '🐢', lesson: 'shell-6' }, { id: 'gold-shell', name: L('රන් කටුව', 'Golden shell'), icon: '🏆', lesson: 'shell-9' },
  ] },
  { slot: 'friend', name: L('මිතුරා', 'Friend'), icon: '🐾', items: [NONE(L('කිසිවක් නැත', 'Nothing')), { id: 'frog', name: L('පොකුණේ ගෙම්බා', 'Pond frog'), icon: '🐸', lesson: 'number-line' }, { id: 'chick', name: L('කුකුල් පැටියා', 'Chick'), icon: '🐥', lesson: 'number-types' }, { id: 'turtle', name: L('කුඩා කැස්බෑවා', 'Baby turtle'), icon: '🐢', lesson: 'shell-3' }] },
  { slot: 'hold', name: L('අතට', 'Hand'), icon: '✋🏽', items: [NONE(L('කිසිවක් නැත', 'Nothing')), { id: 'protractor', name: L('රන් කෝණමානය', 'Golden protractor'), icon: '📐', lesson: 'angles' }, { id: 'umbrella', name: L('දේදුනු කුඩය', 'Rainbow umbrella'), icon: '☂️', lesson: 'estimation' }] },
  { slot: 'wrist', name: L('මැණික් කටුවට', 'Wrist'), icon: '⌚', items: [NONE(L('කිසිවක් නැත', 'Nothing')), { id: 'watch', name: L('දිලිසෙන අත් ඔරලෝසුව', 'Shining watch'), icon: '⌚', lesson: 'time' }] },
  { slot: 'shoes', name: L('සපත්තු', 'Shoes'), icon: '👟', items: [
    { id: 'black', name: L('කළු', 'Black'), icon: '#23262e' }, { id: 'white', name: L('සුදු', 'White'), icon: '#f3f1ea' }, { id: 'red', name: L('රතු', 'Red'), icon: '#e0403f', stars: 20 }, { id: 'blue', name: L('නිල්', 'Blue'), icon: '#2f73d0', stars: 50 }, { id: 'gold', name: L('රන්', 'Gold'), icon: '#ffc52e', stars: 200 },
  ] },
  { slot: 'hair', name: L('කොණ්ඩය', 'Hair'), icon: '💇', items: [
    { id: 'plaits', name: L('කරල් දෙක', 'Two plaits'), icon: '🎀', only: 'girl' }, { id: 'short', name: L('කොට', 'Short'), icon: '👦', only: 'boy' }, { id: 'side', name: L('පැත්තට පීරූ', 'Side parting'), icon: '💈', only: 'boy' }, { id: 'spiky', name: L('කටු මෙන්', 'Spiky'), icon: '🦔', only: 'boy' }, { id: 'crop', name: L('ඉතා කොටට කැපූ', 'Crew cut'), icon: '✂️', only: 'boy' }, { id: 'bob', name: L('බොබ්', 'Bob'), icon: '👧', only: 'girl' }, { id: 'tail', name: L('පෝනි ටේල්', 'Ponytail'), icon: '🐴', only: 'girl' }, { id: 'bun', name: L('බැඳි කොණ්ඩය', 'Bun'), icon: '🧶', only: 'girl' }, { id: 'curly', name: L('රැලි', 'Curly'), icon: '🌀' }, { id: 'scarf', name: L('හිස් වැස්ම', 'Headscarf'), icon: '🧕', only: 'girl' },
  ] },
  { slot: 'tint', name: L('කොණ්ඩයේ පාට', 'Hair colour'), icon: '🎨', items: [
    { id: '#221a1c', name: L('කළු', 'Black'), icon: '#221a1c' }, { id: '#4a2c20', name: L('දුඹුරු', 'Brown'), icon: '#4a2c20' }, { id: '#7a4526', name: L('ලා දුඹුරු', 'Light brown'), icon: '#7a4526' }, { id: '#2f5bd0', name: L('නිල්', 'Blue'), icon: '#2f5bd0', stars: 100 }, { id: '#e0479a', name: L('රෝස', 'Pink'), icon: '#e0479a', stars: 135, only: 'girl' }, { id: '#2a9d5c', name: L('කොළ', 'Green'), icon: '#2a9d5c', stars: 135, only: 'boy' }, { id: '#7b3fd0', name: L('දම්', 'Purple'), icon: '#7b3fd0', stars: 165, only: 'girl' }, { id: '#e06a24', name: L('තැඹිලි', 'Orange'), icon: '#e06a24', stars: 165, only: 'boy' },
  ] },
  { slot: 'skin', name: L('සමේ පාට', 'Skin colour'), icon: '🖐🏽', items: ['#c98d5f', '#e3b08a', '#b0744a', '#8f5a38', '#6d432b'].map((c, i) => ({ id: c, name: L(`පාට ${i + 1}`, `Colour ${i + 1}`), icon: c })) },
  { slot: 'body', name: L('ළමයා', 'Child'), icon: '🧒', items: [{ id: 'girl', name: L('ගැහැණු ළමයා', 'Girl'), icon: '👧🏽' }, { id: 'boy', name: L('පිරිමි ළමයා', 'Boy'), icon: '👦🏽' }] },
]
export const itemsOf = (slot: Slot) => SLOTS.find((s) => s.slot === slot)!.items

/** The pages of the wardrobe. Each has two kinds of things. */
export const PAGES: { id: string; name: string; icon: string; slots: [Slot, Slot] }[] = [
  { id: 'clothes', name: L('ඇඳුම්', 'Clothes'), icon: '👕', slots: ['outfit', 'shoes'] },
  { id: 'hair', name: L('කොණ්ඩය', 'Hair'), icon: '✂️', slots: ['hair', 'tint'] },
  { id: 'head', name: L('හිසට', 'Head'), icon: '🧢', slots: ['hat', 'glasses'] },
  { id: 'trip', name: L('පිටට', 'Back'), icon: '🎒', slots: ['back', 'friend'] },
  { id: 'hand', name: L('අතට', 'Hand'), icon: '⌚', slots: ['hold', 'wrist'] },
  { id: 'me', name: L('මම', 'Me'), icon: '🙂', slots: ['body', 'skin'] },
]

const fits = (item: Item, body: Character['body']) => !item.only || item.only === body
/** What a girl or a boy can choose from. */
export const itemsFor = (slot: Slot, body: Character['body']) => itemsOf(slot).filter((i) => fits(i, body))

export type Look = Record<Slot, string> & { body: 'girl' | 'boy' }
/** Everything the figure wears, with the gaps filled in. */
export function lookOf(character: Character): Look {
  const usual: Partial<Record<Slot, string>> = character.body === 'boy' ? { back: 'teal' } : {}
  const look = Object.fromEntries(SLOTS.map(({ slot }) => {
    // Something that was chosen before as a girl or a boy is not worn by the other, but it is kept.
    const items = itemsFor(slot, character.body)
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
/** The figure without the things that the child has not won. */
export const owned = (character: Character, stars: number, finished: string[]) =>
  Object.fromEntries(Object.entries(character).filter(([slot, id]) => {
    const item = SLOTS.find((s) => s.slot === slot)?.items.find((i) => i.id === id)
    return !item || isOpen(item, stars, finished)
  })) as Character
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
export const opened = (from: number, to: number, body: Character['body']) => PRIZES.filter((i) => fits(i, body) && i.stars! > from && i.stars! <= to)
export const nextPrize = (stars: number, body: Character['body']) => PRIZES.find((i) => fits(i, body) && i.stars! > stars)
