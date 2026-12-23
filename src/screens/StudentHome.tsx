import { changeMedium, count, EN, L } from '../lang'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { backend } from '../backend'
import { Logo } from '../brand/Logo'
import type { StudentUser } from '../backend/types'
import { readTold, saveCharacter, useCharacter } from '../character'
import { COUNTRIES, countryOf, standings, type Standing } from '../countries'
import { cheer } from '../fx/bus'
import { GRAND, GRAND_LABEL, grandOf, ISLANDS } from '../grand'
import { readJourney, saveJourney } from '../journey'
import { still } from '../lib/motion'
import { canVibrate } from '../lib/haptics'
import { chestMusic, chime, feel, isMuted, play, radiance, setMuted } from '../lib/sound'
import { ACTIVITIES, LESSONS } from '../practicals/catalog'
import { useApp } from '../store'
import Hole from '../three/Hole'
import { BUILDING, WALKING } from '../three/Crossing'
import { DEPART } from '../three/footpath'
import { LAYING, RISING } from '../three/Palace'
import { ASHORE, SAILING } from '../three/Voyage'
import { labels, useWorld } from '../three/world'
import { isGolden, sealOf, shellOf, starsOf, TITLE } from '../turtle/shell'
import { opened, treasureIn, wear } from '../wardrobe'
import Certificate from './Certificate'
import Passport from './Passport'
import Rehearsal from './Rehearsal'

const Lock = () => <svg viewBox="0 0 24 24" className="lock" aria-hidden="true"><path d="M7.500 10V7.500a4.500 4.500 0 0 1 9 0V10" /><rect x="5" y="10" width="14" height="10.500" rx="2.500" /></svg>
const titleOf = (id: string) => LESSONS.find((l) => l.id === id)?.title ?? L('අවසන් අභියෝගය', 'Final challenge')
/** Always the same words when a final challenge opens. */
const GREETING = L('සුබ පැතුම්!', 'Congratulations!')
/** Where in a country there is still something to do. */
const nextStop = ({ isles }: Standing) => (isles.find((i) => i.open && i.done < i.of) ?? isles[0]).id
/** Ties a name button to its place in the 3D map. */
const pin = (id: string) => (element: HTMLElement | null) => {
  if (element) labels.set(id, element)
  else labels.delete(id)
}

/** The arrow from a name to its place on the map. It is drawn by `stick`. */
const Lead = () => <svg className="pointer" aria-hidden="true"><path /></svg>

/** The map: the countries of the world, or the islands of one of them. They are 3D; their names are buttons that float in front. */
export default function StudentHome({ user, onOpen, onTurtle, onCharacter, onCelebrate }: { user: StudentUser; onOpen(id: string): void; onCelebrate(): void; /** Told where the child was when the turtle came. */ onTurtle(from: number | null): void; onCharacter(): void }) {
  const { progress, openings, waiting, leave } = useApp()
  const country = useWorld((s) => s.country)
  const voyage = useWorld((s) => s.voyage)
  const hop = useWorld((s) => s.hop)
  const chest = useWorld((s) => s.chest)
  const mine = useCharacter((s) => s.character)
  const [quiet, setQuiet] = useState(isMuted())
  const [note, setNote] = useState('')
  const [passport, setPassport] = useState<{ fresh: number | null } | null>(null)
  /** The country that has just opened, while it is being announced. */
  const [arrived, setArrived] = useState<number | null>(null)
  /** The turtle has just come, and introduces itself. */
  const [visitor, setVisitor] = useState(false)
  /** The country that the turtle interrupted. */
  const [left, setLeft] = useState<number | null>(null)
  /** The world is being lit up and joined by bridges, that is done, the palace is rising, it stands, or the child visits it. */
  const [show, setShow] = useState<'lights' | 'lit' | 'rising' | 'risen' | 'visit' | null>(null)
  /** The child is in the light behind a gate, and nothing else can be seen. */
  const [white, setWhite] = useState(false)
  const [paper, setPaper] = useState(false)
  const palace = useWorld((s) => s.palace === 'yes')
  const call = useWorld((s) => s.call)
  const timers = useRef<number[]>([])
  const standing = standings(progress, openings)
  const grand = grandOf(standing, progress)
  const shell = shellOf(progress, openings)
  const stars = starsOf(progress)
  const fresh = opened(readTold(user.id).seen, stars).length > 0
  const state = standing.map((s) => `${+s.open}${+s.ready}${+!!s.won}${s.isles.map((i) => +i.open)}`).join() + [grand.bright, grand.open, !!grand.won]
  const swims = shell.open
  const here = country === null ? null : standing[country]
  const cells = shell.lit.join()
  // The turtle on the map carries the lit cells too. New ones wait until they are celebrated on the shell.
  useEffect(() => {
    const told = readJourney(user.id).cells
    useWorld.setState((s) => ({ shell: { ...s.shell, lit: cells ? cells.split(',').map(Number).filter((n) => told.includes(n)) : [] } }))
  }, [cells, user.id])

  const champion = !!grand.won
  useLayoutEffect(() => useWorld.setState({ champion }), [champion])

  /** `through` the gate of the country before, whose final challenge the child has just won. */
  const sail = useCallback((to: number, through: boolean) => {
    const from = through ? to - 1 : Math.max(0, Math.min(countryOf(useWorld.getState().island), to - 1))
    const after = (seconds: number, work: () => void) => timers.current.push(window.setTimeout(work, still ? 0 : seconds * 1000))
    const land = () => {
      const first = LESSONS.find((l) => countryOf(l.id) === to)!.id
      saveJourney(user.id, { opened: [...readJourney(user.id).opened, to + 1] })
      useWorld.setState({ voyage: null, country: to, island: first })
      play('done')
      cheer(3)
    }
    setNote('')
    const lead = through ? DEPART.shore + DEPART.end : 0
    if (through) {
      useWorld.setState({ country: from, island: COUNTRIES[from].final, voyage: { from, to, through, step: 'gate' } })
      play('horn')
      after(DEPART.open, () => {
        useWorld.setState((s) => ({ gates: [...s.gates, from], voyage: { from, to, through, step: 'light' } }))
        radiance(DEPART.shore - DEPART.open)
        feel('unlock')
      })
      after(DEPART.white, () => setWhite(true))
      after(DEPART.shore, () => useWorld.setState({ voyage: { from, to, through, step: 'shore' } }))
      // The time of its animation.
      after(DEPART.white + 1.6, () => setWhite(false))
    }
    after(lead, () => useWorld.setState({ country: null, voyage: { from, to, through, step: 'lock' } }))
    after(lead + 2.4, () => {
      useWorld.setState((s) => ({ open: s.open.map((o, i) => o || i === to), voyage: { from, to, through, step: 'break' } }))
      setArrived(to)
      play('boom')
      feel('unlock')
      cheer(2)
    })
    after(lead + 4.2, () => {
      useWorld.setState({ voyage: { from, to, through, step: 'sail' } })
      play('horn')
    })
    after(lead + 4.2 + SAILING + ASHORE, land)
  }, [user.id])

  const walk = useCallback((to: string, from: string) => {
    const after = (seconds: number, work: () => void) => timers.current.push(window.setTimeout(work, still ? 0 : seconds * 1000))
    setNote('')
    useWorld.setState({ island: from, hop: { from, to, step: 'lock' } })
    // Time for the clouds to part after a lesson.
    after(2.2, () => {
      useWorld.setState((s) => ({ isles: [...s.isles, to], hop: { from, to, step: 'break' } }))
      play('boom')
      feel('unlock')
      cheer(1)
    })
    after(3.4, () => useWorld.setState({ hop: { from, to, step: 'build' } }))
    after(3.4 + BUILDING, () => useWorld.setState({ hop: { from, to, step: 'walk' } }))
    after(3.4 + BUILDING + WALKING, () => {
      saveJourney(user.id, { isles: [...readJourney(user.id).isles, to] })
      useWorld.setState({ hop: null, island: to })
      play('done')
      cheer(2, null, COUNTRIES.some((c) => c.final === to) ? GREETING : undefined)
    })
  }, [user.id])

  /** Night falls, the finished islands light up one by one, and golden bridges join the countries. */
  const illuminate = () => {
    const done = standing.flatMap((s) => s.isles.filter((i) => i.done === i.of).map((i) => i.id))
    const after = (seconds: number, work: () => void) => timers.current.push(window.setTimeout(work, still ? 0 : seconds * 1000))
    setNote('')
    setShow('lights')
    useWorld.setState({ country: null, dusk: 1, lit: [], call: null })
    const first = 2.6, each = 0.55
    done.forEach((id, i) => after(first + i * each, () => {
      useWorld.setState((s) => ({ lit: [...s.lit ?? [], id] }))
      chime(i)
    }))
    const all = first + done.length * each + 0.6
    after(all, () => useWorld.setState({ bridge: 'coming' }))
    after(all + LAYING + 0.4, () => {
      saveJourney(user.id, { lights: true })
      play('done')
      feel('unlock')
      cheer(3)
      setShow('lit')
    })
  }
  /** The palace of the grand challenge comes up where the bridges meet. */
  const raise = () => {
    const after = (seconds: number, work: () => void) => timers.current.push(window.setTimeout(work, still ? 0 : seconds * 1000))
    setNote('')
    setShow('rising')
    useWorld.setState((s) => ({ country: null, dusk: 0.9, lit: standing.flatMap((c) => c.isles.map((i) => i.id)), bridge: 'yes', call: null, palace: s.palace }))
    after(1.6, () => useWorld.setState({ palace: 'coming' }))
    after(1.8 + RISING, () => {
      saveJourney(user.id, { palace: true })
      useWorld.setState({ palace: 'yes', visiting: true })
      feel('unlock')
      cheer(2, null, GREETING)
      setShow('risen')
    })
  }
  const endShow = () => {
    setShow(null)
    useWorld.setState({ dusk: null, visiting: false })
  }
  /** To the palace, with the child. The grand challenge itself begins there. */
  const visitPalace = () => {
    play('whoosh')
    setNote('')
    setShow('visit')
    useWorld.setState({ visiting: true, call: null })
  }

  // Keeps the 3D map in step with the results, and celebrates what is new: first the stamp, then the next country, then the treasure of an island
  // and the way to the next one.
  useLayoutEffect(() => {
    if (useWorld.getState().voyage || useWorld.getState().hop || useWorld.getState().chest || show) return
    // A country where the child has already played is nothing new, for example on another device.
    const played = standing.filter((s) => s.done > 0).map((s) => s.country.number)
    const given = standing.flatMap((s) => s.isles.filter((i) => i.given).map((i) => i.id))
    const known = readJourney(user.id)
    saveJourney(user.id, { opened: [...new Set([...known.opened, ...played])], isles: [...new Set([...known.isles, ...given])] })
    const told = readJourney(user.id)
    useWorld.setState({ open: standing.map((s) => s.open && told.opened.includes(s.country.number)), isles: standing.flatMap((s) => s.isles.filter((i) => i.open && told.isles.includes(i.id)).map((i) => i.id)) })
    useWorld.setState({ bridge: told.lights ? 'yes' : 'no', palace: told.palace ? 'yes' : 'no' })
    const news = standing.findLastIndex((s) => s.open && !told.opened.includes(s.country.number))
    // After the stamp the gate stands open. The one to a new country opens before the child's eyes.
    useWorld.setState({ gates: standing.flatMap((s, i) => (s.won && told.stamps.includes(s.country.number) && i !== news - 1 ? [i] : [])) })
    if (passport) return
    const stamp = standing.findIndex((s) => s.won && !told.stamps.includes(s.country.number))
    if (stamp >= 0) return setPassport({ fresh: stamp })
    // The app was closed before the crowning.
    if (grand.won && !told.crowned) return onCelebrate()
    if (news < 0) {
      const greet = () => {
        if (!swims || told.turtle) return
        // This runs again when the map of the world has come.
        if (country !== null) setLeft(country)
        useWorld.setState({ country: null })
        setVisitor(true)
        play('horn')
        cheer(1)
      }
      if (arrived !== null) return
      const wonders = () => {
        if (grand.bright && !told.lights) illuminate()
        else if (grand.open && !told.palace) raise()
        else return false
        return true
      }
      if (country === null) return wonders() ? undefined : greet()
      const { isles } = standing[country]
      const prize = isles.find((i) => i.done === i.of && treasureIn(i.id) && !told.chests.includes(i.id))
      // The chest brings its own music.
      if (prize) return useWorld.setState({ island: prize.id, chest: { isle: prize.id, open: false } })
      if (wonders()) return
      const next = isles.findIndex((i) => i.open && !told.isles.includes(i.id))
      if (next > 0) walk(isles[next].id, isles[next - 1].id)
      else greet()
      return
    }
    // With two new countries at once, the child sails to the last one.
    saveJourney(user.id, { opened: standing.filter((s, i) => s.open && i !== news).map((s) => s.country.number) })
    sail(news, news > 0 && !!standing[news - 1].won)
    // `state` stands for everything in `standing` that matters here.
  }, [state, swims, passport, user.id, sail, walk, country, arrived, hop, chest, show]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    // At the start the child stands where there is still something to do.
    if (useWorld.getState().country === null && !useWorld.getState().voyage) {
      useWorld.setState({ island: nextStop(standing.findLast((s) => s.open)!) })
    }
    return () => {
      timers.current.forEach(clearTimeout)
      useWorld.setState({ voyage: null, hop: null, chest: null, call: null, dusk: null, visiting: false })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const enter = (i: number) => {
    useWorld.setState({ call: null })
    const { open } = standing[i]
    if (!open) {
      play('wrong')
      const before = standing[i - 1]
      const left = before.of - before.done
      return setNote(L(`තාම lock. ${before.country.name} රටේ ${left ? `තව levels ${left}කුයි අවසන් අභියෝගයයි` : 'අවසන් අභියෝගය'} ඉතුරුයි.`, `Still locked. In ${before.country.name}, ${left ? `${count(left, 'levels')} and the final challenge are` : 'the final challenge is'} left.`))
    }
    play('whoosh')
    setNote('')
    if (countryOf(useWorld.getState().island) !== i) useWorld.setState({ island: nextStop(standing[i]) })
    useWorld.setState({ country: i })
  }
  const treasure = chest && treasureIn(chest.isle)
  const openChest = () => {
    useWorld.setState({ chest: { ...chest!, open: true } })
    chestMusic.open()
    feel('chest')
    cheer(3)
  }
  const keep = (now: boolean) => {
    play(now ? 'found' : 'tap')
    if (now && mine) saveCharacter(user.id, wear(mine, treasure!.slot, treasure!.item.id))
    saveJourney(user.id, { chests: [...readJourney(user.id).chests, chest!.isle] })
    useWorld.setState({ chest: null })
  }
  const met = (go: boolean) => {
    play(go ? 'whoosh' : 'tap')
    saveJourney(user.id, { turtle: true })
    setVisitor(false)
    if (!go) return useWorld.setState({ country: left })
    // It is already here when it has just introduced itself.
    if (visitor || still) return onTurtle(visitor ? left : null)
    setNote('')
    useWorld.setState({ call: 'coming' })
    // In case nothing is being drawn.
    timers.current.push(window.setTimeout(() => { if (useWorld.getState().call === 'coming') useWorld.setState({ call: 'here' }) }, 6000))
  }
  useEffect(() => {
    if (call !== 'here') return
    // A moment to see it arrive.
    const timer = setTimeout(() => onTurtle(null), 450)
    return () => clearTimeout(timer)
  }, [call]) // eslint-disable-line react-hooks/exhaustive-deps
  const swim = () => {
    if (call) return
    if (swims) return met(true)
    play('wrong')
    setNote(L(`"${titleOf(LESSONS[0].id)}" දූපත ඉවර කළාම කැස්බෑවා ඔයාට කතා කරනවා`, `The turtle will talk to you when you finish the island “${titleOf(LESSONS[0].id)}”`))
  }
  const visit = (index: number) => {
    const { isles } = here!
    if (isles[index].open) return onOpen(isles[index].id)
    play('wrong')
    const left = isles.slice(0, index).findLast((i) => i.done < i.of)!
    setNote(index === isles.length - 1 ? L(`තාම lock. මේ රටේ තව levels ${here!.of - here!.done}ක් ඉතුරුයි.`, `Still locked. ${count(here!.of - here!.done, 'levels')} left in this country.`) : L(`තාම lock. "${titleOf(left.id)}" දූපතේ තව levels ${left.of - left.done}ක් ඉතුරුයි.`, `Still locked. ${count(left.of - left.done, 'levels')} left on the island “${titleOf(left.id)}”.`))
  }
  const starsIn = (lesson: string) => {
    const activities = ACTIVITIES.filter((a) => a.lesson === lesson)
    return progress.filter((p) => activities.some((a) => a.id === p.practical)).reduce((sum, p) => sum + p.stars, 0)
  }
  const gates = standing.filter((s) => !s.won).length
  const shakes = canVibrate()
  const hush = () => {
    setMuted(!quiet)
    setQuiet(!quiet)
    play('place')
    // On a computer the picture on the button says it all.
    if (shakes) setNote(quiet ? L('Sound සහ vibration on', 'Sound and vibration are on') : L('Sound සහ vibration off', 'Sound and vibration are off'))
  }
  const heard = shakes ? L('Sound සහ vibration', 'the sound and vibration') : L('Sound', 'the sound')
  return (
    <main className={visitor ? 'home visited' : show && show !== 'lights' ? 'home shown' : 'home'}>
      <header className="top">
        <span className="badge"><b>★ {stars}</b><i>{user.classCode}</i></span>
        <button className="dress" aria-label={fresh ? L('මගේ චරිතය. අලුත් දේවල් තියෙනවා', 'My character. There are new things') : L('මගේ චරිතය', 'My character')} onClick={onCharacter}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.2" /><path d="M4.5 20.5q0-6.5 7.5-6.5t7.5 6.5" /></svg>
          <span>{L(<><i>මගේ </i>චරිතය</>, <><i>My </i>Character</>)}</span>{fresh && <b className="fresh" />}
        </button>
        <button aria-label="Passport" onClick={() => { play('tap'); setPassport({ fresh: null }) }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.500" /><circle cx="12" cy="10.500" r="3.500" /><path d="M9 17.500h6M8.500 10.500h7" /></svg>
        </button>
        <button className="tongue" lang={L('en', 'si')} aria-label={L('Change to English medium', 'සිංහල medium එකට මාරු වෙන්න')} onClick={() => changeMedium(EN ? 'si' : 'en')}>{L('EN', 'සිං')}</button>
        <button aria-label={quiet ? L(`${heard} on කරන්න`, `Turn ${heard} on`) : L(`${heard} off කරන්න`, `Turn ${heard} off`)} onClick={hush}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z" fill="currentColor" /><path d={quiet ? 'M15.5 9.5l5 5m0-5l-5 5' : 'M15.5 9q2.5 3 0 6m2.8-8.5q4.6 5.5 0 11'} /></svg>
        </button>
        <button aria-label={L('Logout', 'Log out')} onClick={() => void leave()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 4H6v16h7M10.5 12H20m-3.5-3.5L20.5 12 17 15.5" /></svg>
        </button>
      </header>
      <div className="greeting" style={{ visibility: visitor || show ? 'hidden' : undefined }} key={`greeting-${country}`}>
        {here ? (
          <>
            <button className="toworld" disabled={!!hop || !!chest || !!voyage} onClick={() => { play('whoosh'); setNote(''); setArrived(null); useWorld.setState({ country: null }) }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>World map</button>
            <h1>{here.country.name}</h1>
            <p role="status">{voyage ? L('දොර ඇරෙනවා! බෝට්ටුවට යමු', 'The gate is opening! To the boat') : chest ? L(`"${titleOf(chest.isle)}" දූපත ඉවරයි!`, `You finished the island “${titleOf(chest.isle)}”!`) : hop ? (hop.step === 'lock' ? L('බලන්න…', 'Look…') : L(`අලුත් දූපතක් ඇරුණා: ${titleOf(hop.to)}`, `A new island is open: ${titleOf(hop.to)}`)) : note || (here.won ? L('මේ රට ඉවරයි! තරු වැඩි කරගන්න ආයේ යන්න පුළුවන්', 'You finished this country! You can go back for more stars') : here.ready ? L('දොර ළඟට යමු. අවසන් අභියෝගය බලාගෙන ඉන්නවා!', 'Go to the gate. The final challenge is waiting!') : L('අද මොන දූපතටද යන්නේ?', 'Which island shall we visit today?'))}</p>
          </>
        ) : (
          <>
            {!voyage && <Logo />}
            <h1>{voyage ? (arrived === null ? L('බලන්න…', 'Look…') : L('යමු!', 'Let us go!')) : L(`ආයුබෝවන් ${user.name}!`, `Hello ${user.name}!`)}</h1>
            <p role="status">{voyage ? '' : note || (grand.won ? L('ඔයා ගණිත ලෝකයේ ශූරයා!', 'You are the Champion of the World of Maths!') : grand.open ? L('මාලිගාවේ මහා අභියෝගය බලාගෙන ඉන්නවා!', 'The grand challenge is waiting in the palace!') : L('අද මොන රටටද යන්නේ?', 'Which country shall we visit today?'))}</p>
          </>
        )}
        {waiting > 0 && <p className="note">{L(<>Internet ආවාම results {waiting}ක් ගුරුවරයාට යනවා. ඒවා මේ device එකේ safe.</>, <>{count(waiting, 'results')} will go to your teacher when there is internet. They are safe on this device.</>)}</p>}
      </div>
      <Hole shot={visitor ? 'shell' : show === 'rising' || show === 'risen' || show === 'visit' ? 'palace' : country === null ? 'world' : 'map'} />
      {treasure ? (
        <section className="treasure" role="status" key={`${chest.isle}${chest.open}`}>
          {chest.open ? (
            <>
              <h2>{treasure.item.name}!</h2>
              <p>{L('මේක දිනාගන්න පුළුවන් මේ දූපත ඉවර කරලා විතරයි.', 'The only way to win this is to finish this island.')}</p>
              <div><button className="main" onClick={() => keep(true)}>{L('දැන් ම දාගන්න', 'Put it on now')}</button><button className="quiet" onClick={() => keep(false)}>{L('පස්සේ', 'Later')}</button></div>
            </>
          ) : <><h2>{L('නිධන් පෙට්ටියක්!', 'A treasure chest!')}</h2><div><button className="main" onClick={openChest}>{L('අරින්න', 'Open it')}</button></div></>}
        </section>
      ) : backend.trial && <Rehearsal user={user} standing={standing} country={country} hidden={!!voyage || !!hop || arrived !== null || visitor || !!show} onShow={onCelebrate} />}
      {!voyage && !here && !visitor && !show && (
        <ol className="lessons lands" key="world">
          {standing.map((s, i) => (
            <li key={s.country.id} ref={pin(s.country.id)}>
              <Lead />
              <button className={s.open ? '' : 'locked'} onClick={() => enter(i)}>
                <small>{L(<>රට {s.country.number}</>, <>Country {s.country.number}</>)}{s.won && L(' · ✓ ඉවරයි', ' · ✓ Finished')}</small>
                <strong>{!s.open && <Lock />}{s.country.name}</strong>
                {s.open && (!s.won || s.isles.some((i) => i.done === i.of && treasureIn(i.id) && !readJourney(user.id).chests.includes(i.id))) && <>{!s.won && <span className="meter"><i style={{ width: `${(s.done / s.of) * 100}%` }} /></span>}<span>{!s.won && `Levels ${s.done}/${s.of}`}{s.isles.some((i) => i.done === i.of && treasureIn(i.id) && !readJourney(user.id).chests.includes(i.id)) && ' 🎁'}</span></>}
              </button>
            </li>
          ))}
          {palace && (
            <li ref={pin('palace')} className="crowning">
              <Lead />
              <button onClick={visitPalace}>
                <strong>{GRAND_LABEL}</strong>
                {grand.won && <span>✓ ★ {grand.won.stars}</span>}
              </button>
            </li>
          )}
          <li ref={pin('turtle')} className="swimmer">
            <button className={swims ? '' : 'locked'} onClick={swim}>
              <strong>{!swims && <Lock />}{TITLE}</strong>
              {swims && <span>{isGolden(progress) && !readJourney(user.id).golden ? L('🎁 තෑග්ගක්!', '🎁 A gift!') : `🐢 ${shell.lit.length}/9`}</span>}
            </button>
          </li>
        </ol>
      )}
      {!voyage && !hop && !chest && here && arrived === null && (
        <ol className="lessons" key={`country-${country}`}>
          {here.isles.slice(0, -1).map(({ id, done, of, open }, index) => (
            <li key={id} ref={pin(id)}>
              <button className={open ? '' : 'locked'} onClick={() => visit(index)}>
                <strong>{!open && <Lock />}{titleOf(id)}</strong>
                {open && <><span className="meter"><i style={{ width: `${(done / of) * 100}%` }} /></span><span>{done === of ? '✓' : `${done}/${of}`} · ★ {starsIn(id)}</span></>}
              </button>
            </li>
          ))}
          <li ref={pin(here.country.final)}>
            <button className={here.ready ? 'gate' : 'locked'} onClick={() => visit(here.isles.length - 1)}>
              <strong>{L(<>{!here.ready && <Lock />}අවසන් අභියෝගය</>, <>{!here.ready && <Lock />}Final challenge</>)}</strong>
              <span>{here.won ? `✓ ★ ${here.won.stars}` : here.ready ? L('දැන් යමු!', 'Let us go!') : L(`තව levels ${here.of - here.done}`, `${count(here.of - here.done, 'levels')} left`)}</span>
            </button>
          </li>
        </ol>
      )}
      {arrived !== null && (
        <section className="arrival" role="status">
          <h2>{L('අලුත් රටක් ඇරුණා!', 'A new country is open!')}</h2>
          <p><b>{standing[arrived].country.name}</b>{!standing[arrived - 1]?.won && openings.includes(arrived + 1) && <>{L(<><br />ගුරුවරයා ඔයාට මේ රට ඇරලා දුන්නා</>, <><br />Your teacher opened this country for you</>)}</>}</p>
          {!voyage && <button className="main" onClick={() => { play('tap'); setArrived(null) }}>{L('ගවේෂණය පටන් ගමු', 'Start exploring')}</button>}
        </section>
      )}
      {visitor && !here && (
        <section className="arrival" role="status">
          <h2>{L('කැස්බෑවෙක් ඇවිත්!', 'A turtle is here!')}</h2>
          <p>{L('පිටේ puzzle 9ක් තියෙනවා. කැමති වෙලාවක ඇවිත් සෙල්ලම් කරන්න.', 'There are 9 puzzles on its shell. Come and play whenever you like.')}</p>
          <button className="main" onClick={() => met(true)}>{L('යමු!', 'Let us go!')}</button>
          <button className="quiet" onClick={() => met(false)}>{L('පස්සේ', 'Later')}</button>
        </section>
      )}
      {show === 'lit' && (
        <section className="arrival" role="status">
          <h2>{L('ගණිත ලෝකය එළිය වුණා!', 'The World of Maths is bright!')}</h2>
          <p>{grand.open ? L(`දූපත් ${ISLANDS} ම ඉවරයි. රටවල් තුන ම දිනුවා!`, `All ${ISLANDS} islands are finished. You won all three countries!`) : L(`දූපත් ${ISLANDS} ම ඉවරයි. තව ${gates === 1 ? 'එක දොරක් විතරයි' : `දොරවල් ${gates}යි`}.`, `All ${ISLANDS} islands are finished. Only ${gates === 1 ? 'one gate is' : `${gates} gates are`} left.`)}</p>
          <button className="main" onClick={() => {
            play('whoosh')
            if (grand.open) return raise()
            endShow()
            const i = standing.findIndex((s) => !s.won)
            useWorld.setState({ country: i, island: standing[i].isles.at(-2)!.id })
          }}>{grand.open ? 'Next' : L('දොර ළඟට යමු', 'To the gate')}</button>
        </section>
      )}
      {white && <div className="dazzle" />}
      {(show === 'risen' || show === 'visit') && (
        <section className="arrival" role="status">
          <h2>{show === 'visit' ? GRAND_LABEL : L(`${GRAND_LABEL} ඇරුණා!`, `The ${GRAND_LABEL.toLowerCase()} is open!`)}</h2>
          <p>{grand.won ? L('ඔයා මේක දිනුවා! තරු වැඩි කරගන්න ආයෙත් කරන්න පුළුවන්.', 'You have won this! You can play it again for more stars.') : L('රටවල් තුනෙන් ම ප්‍රශ්න. දිනුවොත් රන් ඔටුන්න ඔයාට!', 'Questions from all three countries. Win, and the golden crown is yours!')}</p>
          <button className="main" onClick={() => { play('whoosh'); onOpen(GRAND) }}>{L('අභියෝගය පටන් ගමු', 'Start the challenge')}</button>
          <button className="quiet" onClick={() => { play('tap'); endShow() }}>{show === 'visit' ? L('Map එකට', 'To the map') : L('පස්සේ', 'Later')}</button>
        </section>
      )}
      {paper && grand.won && <Certificate user={user} won={grand.won.updatedAt} onClose={() => setPaper(false)} onAgain={onCelebrate} />}
      {passport && (
        <Passport
          user={user} standing={standing} seal={sealOf(progress, openings)} fresh={passport.fresh} champion={!!grand.won} onCertificate={() => { setPassport(null); setPaper(true) }}
          onClose={() => {
            if (passport.fresh !== null) saveJourney(user.id, { stamps: [...readJourney(user.id).stamps, passport.fresh + 1] })
            setPassport(null)
          }}
        />
      )}
    </main>
  )
}
