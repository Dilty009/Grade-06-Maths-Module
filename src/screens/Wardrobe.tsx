import { count, L } from '../lang'
import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { StudentUser } from '../backend/types'
import { readTold, saveCharacter, saveTold, useCharacter } from '../character'
import { LESSONS } from '../practicals/catalog'
import { cheer } from '../fx/bus'
import { standings } from '../countries'
import { GRAND, grandOf } from '../grand'
import { readJourney } from '../journey'
import { play } from '../lib/sound'
import { useApp } from '../store'
import { starsOf, treasuresWon } from '../turtle/shell'
import Hole from '../three/Hole'
import { fitting, useWorld } from '../three/world'
import { picturesOf } from '../three/people/pictures'
import { isOpen, itemsFor, lookOf, nextPrize, PAGES, SLOTS, wear, type Character, type Item, type Slot } from '../wardrobe'
import { follow, WaysOut, whereLeft } from '../way'
import { ToTasks } from './GoOn'

const BEHIND = 2.7
/** Slides a row to the thing that is worn, when the row appears. */
const toChosen = (row: HTMLDivElement | null) => {
  const chosen = row?.querySelector<HTMLElement>('[aria-pressed=true]')
  if (row && chosen) row.scrollLeft = chosen.offsetLeft - (row.clientWidth - chosen.offsetWidth) / 2
}

/** The child dresses their figure. Everything can be tried on; what has been opened with stars is also kept. `onBack` leads to where the child came from, `onPlanets` to the planets. */
export default function Wardrobe({ user, onBack, onPlanets }: { user: StudentUser; onBack(): void; onPlanets(): void }) {
  const { progress, openings } = useApp()
  const ways = useContext(WaysOut)
  const standing = standings(progress, openings)
  const stop = whereLeft(standing, grandOf(standing, progress), progress)
  // Before the first activity the story begins with the planets.
  const fresh = progress.length === 0 && useWorld.getState().planet === null
  const stars = starsOf(progress)
  const finished = treasuresWon(progress)
  const mine = useCharacter((s) => s.character)!
  const [page, setPage] = useState(PAGES[0])
  const [trying, setTrying] = useState<{ character: Character; item: Item } | null>(null)
  const seen = useMemo(() => readTold(user.id).seen, [user.id])
  const grip = useRef<{ x: number; turn: number } | null>(null)
  const look = lookOf(trying?.character ?? mine)
  const { body, skin, tint } = look
  const pictures = useMemo(() => picturesOf(page.slots.filter((s) => s !== 'tint' && s !== 'skin').flatMap((slot) => itemsFor(slot, body).filter((i) => i.id !== 'none').map(({ id }) => ({ slot, id }))), { body, skin, tint }), [page, body, skin, tint])
  const next = nextPrize(stars, look.body)
  const isNew = (item: Item) => !!item.stars && item.stars > seen && isOpen(item, stars)

  useEffect(() => saveTold(user.id, { seen: stars, told: stars }), [user.id, stars])
  useEffect(() => () => {
    useWorld.setState({ trying: null })
    Object.assign(fitting, { turn: 0, changes: 0 })
  }, [])

  const open = (to: typeof page) => {
    play('tap')
    setPage(to)
    // Something that was only tried on is taken off again.
    setTrying(null)
    useWorld.setState({ trying: null })
    fitting.turn = 0
  }
  const put = (slot: Slot, item: Item) => {
    // What is worn on the back is shown from behind.
    fitting.turn = slot === 'back' && item.id !== 'none' ? BEHIND : 0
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
        <button className="back over" onClick={onBack}>Back</button>
        <div
          className="turner" aria-hidden="true"
          onPointerDown={(e) => { grip.current = { x: e.clientX, turn: fitting.turn }; e.currentTarget.setPointerCapture(e.pointerId) }}
          onPointerMove={(e) => { if (grip.current) fitting.turn = grip.current.turn + (e.clientX - grip.current.x) * 0.012 }}
          onPointerUp={() => { grip.current = null }} onPointerCancel={() => { grip.current = null }}
        />
        <p className="bookpage">★ {stars}</p>
      </Hole>
      <section className="panel" aria-label={L("මගේ චරිතය", 'My character')}>
        <div className="wearpages" role="tablist">
          {PAGES.map((p) => (
            <button key={p.id} role="tab" aria-selected={p.id === page.id} onClick={() => open(p)}>
              <i aria-hidden="true">{p.icon}</i>{p.name}{p.slots.some((s) => itemsFor(s, look.body).some(isNew)) && <b className="fresh" aria-label="New" />}
            </button>
          ))}
        </div>
        {page.slots.map((slot) => {
          const { name } = SLOTS.find((s) => s.slot === slot)!
          const items = itemsFor(slot, look.body)
          return (
            <section className="rack" key={slot} aria-label={name}>
              <h2>{name}<span>{items.find((i) => i.id === look[slot])!.name}</span></h2>
              <div ref={toChosen}>
                {items.map((item) => {
                  const has = isOpen(item, stars, finished), colour = slot === 'tint' || slot === 'skin'
                  const picture = pictures[`${slot} ${item.id}`]
                  return (
                    <button key={item.id} aria-label={item.name} aria-pressed={look[slot] === item.id} className={`${colour ? 'colour' : ''} ${has ? '' : 'locked'}`} onClick={() => put(slot, item)}>
                      {colour ? <i className="paint" style={{ background: item.icon }} /> : item.id === 'none' ? <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="M6.500 17.500l11-11" /></svg> : picture ? <img src={picture} alt="" draggable={false} /> : <i>{item.icon.startsWith('#') ? '●' : item.icon}</i>}
                      {!has && <b>{item.lesson ? '🎁' : `★ ${item.stars}`}</b>}
                      {isNew(item) && <em className="fresh" />}
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
        <div className="onward">
          <p className="message" role="status">
            {trying?.item.lesson === GRAND ? <span key={trying.item.id}>{L('මෙය ගණිත ලෝකයේ ශූරයාගේ ඔටුන්න යි. මහා අභියෝගය ජය ගෙන පළඳින්න!', 'This is the crown of the Champion of the World of Maths. Win the grand challenge to wear it!')}</span>
              : trying?.item.lesson?.startsWith('shell-') ? <span key={trying.item.id}>{trying.item.lesson === 'shell-9' ? L('මෙය කැස්බෑවාගේ විශාල ම තෑග්ග යි. පිටේ කොටු 9 ම දල්වා, රහස් සංඛ්‍යාව සොයා දිනා ගන්න!', 'This is the greatest gift of the turtle. Light up all 9 cells and find the secret number to win it!') : L(`මෙය කැස්බෑවාගේ තෑග්ගකි. පිටේ කොටු ${trying.item.lesson.slice(6)}ක් දල්වා දිනා ගන්න!`, `This is a gift of the turtle. Light up ${trying.item.lesson.slice(6)} cells on its shell to win it!`)}</span>
              : trying?.item.lesson ? <span key={trying.item.id}>{L(<>මෙය ඇත්තේ "{LESSONS.find((l) => l.id === trying.item.lesson)!.title}" දූපතේ නිධන් පෙට්ටියේ ය. දූපත නිම කර දිනා ගන්න!</>, <>This is in the treasure chest of the island “{LESSONS.find((l) => l.id === trying.item.lesson)!.title}”. Finish the island to win it!</>)}</span>
              : trying ? <span key={trying.item.id}>{L(<>ලස්සන ය! තව තරු {trying.item.stars! - stars}ක් දිනූ විට {trying.item.name} ඔබට හිමි ය!</>, <>Beautiful, isn't it? Win {count(trying.item.stars! - stars, 'stars')} more and it is yours: {trying.item.name}</>)}</span>
              : next ? <span>{L(<>මීළඟ තෑග්ග: {next.name}. තව තරු {next.stars! - stars}කි</>, <>Next gift: {next.name}. {count(next.stars! - stars, 'stars')} to go</>)}</span> : <span>{L('ඉතා හොඳයි! සියලු තෑගි දිනා ගෙන ඇත!', 'Excellent! You have won all the gifts!')}</span>}
          </p>
          <ToTasks stop={stop} fresh={fresh} onClick={() => { play('whoosh'); if (fresh) onPlanets(); else follow(stop, standing, readJourney(user.id), ways) }} />
        </div>
      </section>
    </main>
  )
}
