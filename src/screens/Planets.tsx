import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { backend } from '../backend'
import type { StudentUser } from '../backend/types'
import { Logo } from '../brand/Logo'
import { COUNTRIES, levelsIn } from '../countries'
import { cheer } from '../fx/bus'
import { travel } from '../fx/travel'
import { readJourney, saveJourney } from '../journey'
import { count, L } from '../lang'
import { still } from '../lib/motion'
import { ascend, feel, play } from '../lib/sound'
import { useApp } from '../store'
import Hole from '../three/Hole'
import { FALL, FLIGHT } from '../three/planets'
import { labels, useWorld } from '../three/world'
import { orbits, WORLDS } from '../worlds'
import Header from './Header'
import { champion } from './rehearse'

const Lock = () => <svg viewBox="0 0 24 24" className="lock" aria-hidden="true"><path d="M7.500 10V7.500a4.500 4.500 0 0 1 9 0V10" /><rect x="5" y="10" width="14" height="10.500" rx="2.500" /></svg>
const pin = (i: number) => (element: HTMLElement | null) => {
  if (element) labels.set(`planet-${i}`, element)
  else labels.delete(`planet-${i}`)
}

/** The first screen after the login: a planet for each term. A press on an open one falls down to its map. */
export default function Planets({ user, onCharacter }: { user: StudentUser; onCharacter(): void }) {
  const { progress, waiting } = useApp()
  const landing = useWorld((s) => s.landing)
  const flight = useWorld((s) => s.flight)
  const [note, setNote] = useState('')
  const timers = useRef<number[]>([])
  const after = (seconds: number, work: () => void) => timers.current.push(window.setTimeout(work, still ? 0 : seconds * 1000))
  const states = orbits(progress)
  const open = states.map((s) => +s.open).join()
  /** The planet to which the spaceship still has to bring the child. The crowning comes first. */
  const next = states.findIndex((s, i) => i > 0 && (s.open || s.soon) && !readJourney(user.id).flown.includes(i + 1))
  const due = next > 0 && readJourney(user.id).crowned ? next : null
  const { done, of } = levelsIn(COUNTRIES.flatMap((c) => c.lessons), progress)

  useLayoutEffect(() => {
    const last = Math.max(0, ...readJourney(user.id).flown)
    useWorld.setState({ planets: open.split(',').map((o) => o === '1'), docked: last ? last - 1 : null })
  }, [open, user.id, flight])
  useEffect(() => {
    if (due === null || useWorld.getState().flight) return
    // Time for the clouds to part after the celebration, or for the ship of the login to go.
    after(2.2, () => {
      setNote('')
      useWorld.setState({ flight: { to: due, step: 'board' } })
      play('horn')
    })
    after(2.2 + FLIGHT.board, () => {
      useWorld.setState({ flight: { to: due, step: 'fly' } })
      play('rocket')
      ascend()
      feel('unlock')
    })
    after(2.2 + FLIGHT.board + FLIGHT.fly, () => {
      saveJourney(user.id, { flown: [...readJourney(user.id).flown, due + 1] })
      useWorld.setState({ flight: { to: due, step: 'arrive' } })
      play('done')
      cheer(3)
    })
  }, [due, user.id])
  useEffect(() => () => {
    timers.current.forEach(clearTimeout)
    useWorld.setState({ landing: null, flight: null, knocked: null })
  }, [])

  const press = (i: number) => {
    if (landing !== null || flight) return
    if (!states[i].open) {
      play('wrong')
      useWorld.setState({ knocked: i })
      after(0.6, () => useWorld.setState({ knocked: null }))
      const before = WORLDS[i - 1].name
      return setNote(states[i].soon ? L(`${WORLDS[i].name} ළඟදී ම පැමිණේ!`, `The ${WORLDS[i].name.toLowerCase()} is coming soon!`) : L(`තවමත් lock. පළමු ව ${before} නිම කරන්න.`, `Still locked. Finish the ${before.toLowerCase()} first.`))
    }
    setNote('')
    play('whoosh')
    useWorld.setState({ landing: i })
    after(FALL, () => travel(() => useWorld.setState({ planet: i, country: null })))
  }
  const there = flight?.step === 'arrive' ? flight.to : null
  return (
    <main className={there !== null ? 'home space shown' : 'home space'}>
      <Header user={user} onNote={setNote} onCharacter={onCharacter} />
      <div className="greeting" style={{ visibility: landing !== null || flight ? 'hidden' : undefined }}>
        <Logo />
        <h1>{L(`ආයුබෝවන් ${user.name}!`, `Hello ${user.name}!`)}</h1>
        <p role="status">{note || L('ග්‍රහලෝකයක් තෝරන්න', 'Choose a planet')}</p>
        {waiting > 0 && <p className="note">{L(<>Internet ලැබුණු විට results {waiting}ක් ගුරුවරයා වෙත යැවේ. ඒවා මෙම device එකේ සුරක්ෂිත ය.</>, <>{count(waiting, 'results')} will go to your teacher when there is internet. They are safe on this device.</>)}</p>}
      </div>
      <Hole shot="space" />
      {backend.trial && (
        <div className="rehearsal" style={{ visibility: landing !== null || flight || due !== null ? 'hidden' : undefined }}>
          <b>Test:</b>
          <button onClick={() => { champion(user.id); saveJourney(user.id, { flown: [] }); useWorld.setState({ docked: null }) }}>{L('යානයේ ගමන බලන්න', 'See the spaceship')}</button>
        </div>
      )}
      {landing === null && !flight && (
        <ol className="lessons lands planets">
          {WORLDS.map((world, i) => (
            <li key={world.name} ref={pin(i)}>
              <button className={states[i].open ? '' : 'locked'} onClick={() => press(i)}>
                <strong>{!states[i].open && <Lock />}{world.name}</strong>
                {states[i].won ? <span>{L('✓ නිමයි', '✓ Finished')}</span> : states[i].open ? <><span className="meter"><i style={{ width: `${(done / of) * 100}%` }} /></span><span>Levels {done}/{of}</span></> : states[i].soon && <span>{L('ළඟදී ම!', 'Coming soon!')}</span>}
              </button>
            </li>
          ))}
        </ol>
      )}
      {there !== null && (
        <section className="arrival" role="status">
          <h2>{L(`${WORLDS[there].name}ට පැමිණ ඇත!`, `You reached the ${WORLDS[there].name.toLowerCase()}!`)}</h2>
          <p>{states[there].open ? L('මෙම ග්‍රහලෝකයේ අලුත් රටවල් ඔබ එන තෙක් බලා සිටී.', 'New countries are waiting for you on this planet.') : L('මෙම ග්‍රහලෝකය තවමත් වලාකුළුවලින් වැසී ඇත. ළඟදී ම අපි එහි බසිමු!', 'This planet is still hidden in clouds. Soon we will land there!')}</p>
          <button className="main" onClick={() => { play('tap'); useWorld.setState({ flight: null }) }}>{L('OK', 'OK')}</button>
        </section>
      )}
    </main>
  )
}
