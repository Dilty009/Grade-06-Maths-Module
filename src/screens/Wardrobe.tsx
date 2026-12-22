import { useEffect, useMemo, useRef, useState } from 'react'
import type { StudentUser } from '../backend/types'
import { readTold, saveCharacter, saveTold, useCharacter } from '../character'
import { cheer } from '../fx/bus'
import { play } from '../lib/sound'
import { useApp } from '../store'
import Hole from '../three/Hole'
import { fitting, useWorld } from '../three/world'
import { isOpen, lookOf, nextPrize, SLOTS, wear, type Character, type Item, type Slot } from '../wardrobe'

const BEHIND = 2.7

/** The child dresses their figure. Everything can be tried on; what has been opened with stars is also kept. */
export default function Wardrobe({ user, onExit }: { user: StudentUser; onExit(): void }) {
  const progress = useApp((s) => s.progress)
  const stars = progress.reduce((sum, p) => sum + p.stars, 0)
  const mine = useCharacter((s) => s.character)!
  const [slot, setSlot] = useState<Slot>('outfit')
  const [trying, setTrying] = useState<{ character: Character; item: Item } | null>(null)
  const seen = useMemo(() => readTold(user.id).seen, [user.id])
  const grip = useRef<{ x: number; turn: number } | null>(null)
  const { items } = SLOTS.find((s) => s.slot === slot)!
  const look = lookOf(trying?.character ?? mine)
  const next = nextPrize(stars)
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
    if (isOpen(item, stars)) {
      play('found')
      setTrying(null)
      useWorld.setState({ trying: null })
      saveCharacter(user.id, character)
      if (item.stars) cheer(1)
    } else {
      play('whoosh')
      setTrying({ character, item })
      useWorld.setState({ trying: character })
    }
  }

  return (
    <main className="practical wardrobe">
      <Hole shot="dress">
        <button className="back over" onClick={onExit}>හරි, යමු</button>
        <div
          className="turner" aria-hidden="true"
          onPointerDown={(e) => { grip.current = { x: e.clientX, turn: fitting.turn }; e.currentTarget.setPointerCapture(e.pointerId) }}
          onPointerMove={(e) => { if (grip.current) fitting.turn = grip.current.turn + (e.clientX - grip.current.x) * 0.012 }}
          onPointerUp={() => { grip.current = null }} onPointerCancel={() => { grip.current = null }}
        />
        <p className="bookpage">★ {stars}</p>
      </Hole>
      <section className="panel" aria-label="මගේ චරිතය">
        <h1>මගේ චරිතය</h1>
        <div className="slots">
          {SLOTS.map((s) => (
            <button key={s.slot} aria-pressed={s.slot === slot} onClick={() => open(s.slot)}>
              <i aria-hidden="true">{s.icon}</i>{s.name}{s.items.some(isNew) && <b className="fresh" aria-label="අලුත්" />}
            </button>
          ))}
        </div>
        <div className="racks" key={slot}>
          {items.map((item) => {
            const has = isOpen(item, stars)
            return (
              <button key={item.id} aria-pressed={look[slot] === item.id} className={has ? '' : 'locked'} onClick={() => put(item)}>
                {item.icon.startsWith('#') ? <i className="paint" style={{ background: item.icon }} aria-hidden="true" /> : <i aria-hidden="true">{item.icon}</i>}
                <span>{item.name}</span>
                {!has && <b>★ {item.stars}</b>}
                {isNew(item) && <b className="open">අලුත්!</b>}
              </button>
            )
          })}
        </div>
        <p className="message" role="status">
          {trying ? <span key={trying.item.id}>ලස්සනයි නේද? තව තරු {trying.item.stars! - stars}ක් දිනුවාම {trying.item.name} ඔයාගේ!</span>
            : next ? <span>ඊළඟ තෑග්ග: {next.name}. තව තරු {next.stars! - stars}යි</span> : <span>නියමයි! හැම තෑග්ගක් ම දිනලා ඉවරයි!</span>}
        </p>
      </section>
    </main>
  )
}
