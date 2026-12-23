import { count, L } from '../lang'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { StudentUser } from '../backend/types'
import { readTold, saveCharacter, saveTold, useCharacter } from '../character'
import { LESSONS } from '../practicals/catalog'
import { cheer } from '../fx/bus'
import { GRAND } from '../grand'
import { play } from '../lib/sound'
import { useApp } from '../store'
import { starsOf, treasuresWon } from '../turtle/shell'
import Hole from '../three/Hole'
import { fitting, useWorld } from '../three/world'
import { isOpen, itemsFor, lookOf, nextPrize, SLOTS, wear, type Character, type Item, type Slot } from '../wardrobe'

const BEHIND = 2.7

/** The child dresses their figure. Everything can be tried on; what has been opened with stars is also kept. */
export default function Wardrobe({ user, onExit }: { user: StudentUser; onExit(): void }) {
  const progress = useApp((s) => s.progress)
  const stars = starsOf(progress)
  const finished = treasuresWon(progress)
  const mine = useCharacter((s) => s.character)!
  const [slot, setSlot] = useState<Slot>('outfit')
  const [trying, setTrying] = useState<{ character: Character; item: Item } | null>(null)
  const seen = useMemo(() => readTold(user.id).seen, [user.id])
  const grip = useRef<{ x: number; turn: number } | null>(null)
  const look = lookOf(trying?.character ?? mine)
  const items = itemsFor(slot, look.body)
  const next = nextPrize(stars, look.body)
  const isNew = (item: Item) => !!item.stars && item.stars > seen && isOpen(item, stars)

  useEffect(() => saveTold(user.id, { seen: stars, told: stars }), [user.id, stars])
  useEffect(() => () => {
    useWorld.setState({ trying: null })
    Object.assign(fitting, { turn: 0, changes: 0 })
  }, [])

  const open = (to: Slot) => {
    play('tap')
    setSlot(to)
    // Something that was only tried on is taken off again.
    setTrying(null)
    useWorld.setState({ trying: null })
    fitting.turn = to === 'back' ? BEHIND : 0
  }
  const put = (item: Item) => {
    const character = wear(mine, slot, item.id)
    fitting.changes++
    if (isOpen(item, stars, finished)) {
      play('found')
      setTrying(null)
      useWorld.setState({ trying: null })
      saveCharacter(user.id, character)
      if (item.stars || item.lesson) cheer(1)
    } else {
      play('whoosh')
      setTrying({ character, item })
      useWorld.setState({ trying: character })
    }
  }

  return (
    <main className="practical wardrobe">
      <Hole shot="dress">
        <button className="back over" onClick={onExit}>{L('හරි, යමු', 'OK, let us go')}</button>
        <div
          className="turner" aria-hidden="true"
          onPointerDown={(e) => { grip.current = { x: e.clientX, turn: fitting.turn }; e.currentTarget.setPointerCapture(e.pointerId) }}
          onPointerMove={(e) => { if (grip.current) fitting.turn = grip.current.turn + (e.clientX - grip.current.x) * 0.012 }}
          onPointerUp={() => { grip.current = null }} onPointerCancel={() => { grip.current = null }}
        />
        <p className="bookpage">★ {stars}</p>
      </Hole>
      <section className="panel" aria-label={L("මගේ චරිතය", 'My character')}>
        <h1>{L('මගේ චරිතය', 'My character')}</h1>
        <div className="slots">
          {SLOTS.map((s) => (
            <button key={s.slot} aria-pressed={s.slot === slot} onClick={() => open(s.slot)}>
              <i aria-hidden="true">{s.slot === 'hair' && look.body === 'boy' ? '💇🏽‍♂️' : s.icon}</i>{s.name}{itemsFor(s.slot, look.body).some(isNew) && <b className="fresh" aria-label="New" />}
            </button>
          ))}
        </div>
        <div className="racks" key={slot}>
          {items.map((item) => {
            const has = isOpen(item, stars, finished)
            return (
              <button key={item.id} aria-pressed={look[slot] === item.id} className={has ? '' : 'locked'} onClick={() => put(item)}>
                {item.icon.startsWith('#') ? <i className="paint" style={{ background: item.icon }} aria-hidden="true" /> : <i aria-hidden="true">{item.icon}</i>}
                <span>{item.name}</span>
                {!has && <b>{item.lesson ? '🎁' : `★ ${item.stars}`}</b>}
                {isNew(item) && <b className="open">New!</b>}
              </button>
            )
          })}
        </div>
        <p className="message" role="status">
          {trying?.item.lesson === GRAND ? <span key={trying.item.id}>{L('මේක ගණිත ලෝකයේ ශූරයාගේ ඔටුන්න. මහා අභියෝගය දිනලා පළඳගන්න!', 'This is the crown of the Champion of the World of Maths. Win the grand challenge to wear it!')}</span>
            : trying?.item.lesson?.startsWith('shell-') ? <span key={trying.item.id}>{trying.item.lesson === 'shell-9' ? L('මේක කැස්බෑවාගේ ලොකු ම තෑග්ග. පිටේ කොටු 9 ම එළිය කරලා, රහස් සංඛ්‍යාව හොයලා දිනාගන්න!', 'This is the greatest gift of the turtle. Light up all 9 cells and find the secret number to win it!') : L(`මේක කැස්බෑවාගේ තෑග්ගක්. පිටේ කොටු ${trying.item.lesson.slice(6)}ක් එළිය කරලා දිනාගන්න!`, `This is a gift of the turtle. Light up ${trying.item.lesson.slice(6)} cells on its shell to win it!`)}</span>
            : trying?.item.lesson ? <span key={trying.item.id}>{L(<>මේක තියෙන්නේ "{LESSONS.find((l) => l.id === trying.item.lesson)!.title}" දූපතේ නිධන් පෙට්ටියේ. දූපත ඉවර කරලා දිනාගන්න!</>, <>This is in the treasure chest of the island “{LESSONS.find((l) => l.id === trying.item.lesson)!.title}”. Finish the island to win it!</>)}</span>
            : trying ? <span key={trying.item.id}>{L(<>ලස්සනයි නේද? තව තරු {trying.item.stars! - stars}ක් දිනුවාම {trying.item.name} ඔයාගේ!</>, <>Beautiful, isn't it? Win {count(trying.item.stars! - stars, 'stars')} more and it is yours: {trying.item.name}</>)}</span>
            : next ? <span>{L(<>ඊළඟ තෑග්ග: {next.name}. තව තරු {next.stars! - stars}යි</>, <>Next gift: {next.name}. {count(next.stars! - stars, 'stars')} to go</>)}</span> : <span>{L('නියමයි! හැම තෑග්ගක් ම දිනලා ඉවරයි!', 'Excellent! You have won all the gifts!')}</span>}
        </p>
      </section>
    </main>
  )
}
