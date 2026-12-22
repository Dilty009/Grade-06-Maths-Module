import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { backend } from '../backend'
import type { StudentUser } from '../backend/types'
import { readTold } from '../character'
import { countryOf, levelsIn, standings } from '../countries'
import { cheer } from '../fx/bus'
import { readJourney, saveJourney } from '../journey'
import { still } from '../lib/motion'
import { isMuted, play, setMuted } from '../lib/sound'
import { ACTIVITIES, LESSONS } from '../practicals/catalog'
import { useApp } from '../store'
import Hole from '../three/Hole'
import { SAILING } from '../three/Voyage'
import { labels, useWorld } from '../three/world'
import { opened } from '../wardrobe'
import Passport from './Passport'
import Rehearsal from './Rehearsal'

const Lock = () => <svg viewBox="0 0 24 24" className="lock" aria-hidden="true"><path d="M7.500 10V7.500a4.500 4.500 0 0 1 9 0V10" /><rect x="5" y="10" width="14" height="10.500" rx="2.500" /></svg>
/** Ties a name button to its place in the 3D map. */
const pin = (id: string) => (element: HTMLElement | null) => {
  if (element) labels.set(id, element)
  else labels.delete(id)
}

/** The map: the countries of the world, or the islands of one of them. They are 3D; their names are buttons that float in front. */
export default function StudentHome({ user, onOpen, onCharacter }: { user: StudentUser; onOpen(id: string): void; onCharacter(): void }) {
  const { progress, openings, waiting, leave } = useApp()
  const country = useWorld((s) => s.country)
  const voyage = useWorld((s) => s.voyage)
  const [quiet, setQuiet] = useState(isMuted())
  const [note, setNote] = useState('')
  const [passport, setPassport] = useState<{ fresh: number | null } | null>(null)
  /** The country that has just opened, while it is being announced. */
  const [arrived, setArrived] = useState<number | null>(null)
  const timers = useRef<number[]>([])
  const standing = standings(progress, openings)
  const stars = progress.reduce((sum, p) => sum + p.stars, 0)
  const fresh = opened(readTold(user.id).seen, stars).length > 0
  const state = standing.map((s) => `${+s.open}${+s.ready}${+!!s.won}`).join()
  const here = country === null ? null : standing[country]

  const sail = useCallback((to: number) => {
    const from = Math.max(0, Math.min(countryOf(useWorld.getState().island), to - 1))
    const after = (seconds: number, work: () => void) => timers.current.push(window.setTimeout(work, still ? 0 : seconds * 1000))
    const land = () => {
      const first = LESSONS.find((l) => countryOf(l.id) === to)!.id
      saveJourney(user.id, { opened: [...readJourney(user.id).opened, to + 1] })
      useWorld.setState({ voyage: null, country: to, island: first })
      play('done')
      cheer(3)
    }
    setNote('')
    useWorld.setState({ country: null, voyage: { from, to, step: 'lock' } })
    after(2.4, () => {
      useWorld.setState((s) => ({ open: s.open.map((o, i) => o || i === to), voyage: { from, to, step: 'break' } }))
      setArrived(to)
      play('boom')
      cheer(2)
    })
    after(4.2, () => {
      useWorld.setState({ voyage: { from, to, step: 'sail' } })
      play('horn')
    })
    after(4.2 + SAILING, land)
  }, [user.id])

  // Keeps the 3D map in step with the results, and celebrates what is new: first the stamp, then the next country.
  useLayoutEffect(() => {
    if (useWorld.getState().voyage) return
    // A country where the child has already played is nothing new, for example on another device.
    const played = standing.filter((s) => s.done > 0).map((s) => s.country.number)
    saveJourney(user.id, { opened: [...new Set([...readJourney(user.id).opened, ...played])] })
    const told = readJourney(user.id)
    useWorld.setState({ open: standing.map((s) => s.open && told.opened.includes(s.country.number)), gates: standing.map((s) => s.ready) })
    if (passport) return
    const stamp = standing.findIndex((s) => s.won && !told.stamps.includes(s.country.number))
    if (stamp >= 0) return setPassport({ fresh: stamp })
    const news = standing.findLastIndex((s) => s.open && !told.opened.includes(s.country.number))
    if (news < 0) return
    // With two new countries at once, the child sails to the last one.
    saveJourney(user.id, { opened: standing.filter((s, i) => s.open && i !== news).map((s) => s.country.number) })
    sail(news)
    // `state` stands for everything in `standing` that matters here.
  }, [state, passport, user.id, sail]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    // At the start the child stands where there is still something to do.
    if (useWorld.getState().country === null && !useWorld.getState().voyage) {
      const now = standing.findLast((s) => s.open)!.country
      const lesson = now.lessons.find((l) => { const { done, of } = levelsIn([l], progress); return done < of }) ?? now.final
      useWorld.setState({ island: lesson })
    }
    return () => {
      timers.current.forEach(clearTimeout)
      if (useWorld.getState().voyage) useWorld.setState({ voyage: null })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const enter = (i: number) => {
    const { open, country: c } = standing[i]
    if (!open) {
      play('wrong')
      const before = standing[i - 1]
      const left = before.of - before.done
      return setNote(`තාම lock. ${before.country.name} රටේ ${left ? `තව මට්ටම් ${left}කුයි අවසන් අභියෝගයයි` : 'අවසන් අභියෝගය'} ඉතුරුයි.`)
    }
    play('whoosh')
    setNote('')
    if (countryOf(useWorld.getState().island) !== i) useWorld.setState({ island: c.lessons[0] })
    useWorld.setState({ country: i })
  }
  const starsIn = (lesson: string) => {
    const activities = ACTIVITIES.filter((a) => a.lesson === lesson)
    return progress.filter((p) => activities.some((a) => a.id === p.practical)).reduce((sum, p) => sum + p.stars, 0)
  }
  const every = standing.every((s) => s.won)
  return (
    <main className="home">
      <header className="top">
        <span className="badge"><b>★ {stars}</b><i>{user.classCode}</i></span>
        <button className="dress" aria-label={fresh ? 'මගේ චරිතය. අලුත් දේවල් තියෙනවා' : 'මගේ චරිතය'} onClick={onCharacter}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.2" /><path d="M4.5 20.5q0-6.5 7.5-6.5t7.5 6.5" /></svg>
          <span><i>මගේ </i>චරිතය</span>{fresh && <b className="fresh" />}
        </button>
        <button aria-label="පාස්පෝට් එක" onClick={() => { play('tap'); setPassport({ fresh: null }) }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.500" /><circle cx="12" cy="10.500" r="3.500" /><path d="M9 17.500h6M8.500 10.500h7" /></svg>
        </button>
        <button aria-label={quiet ? 'සද්දේ දාන්න' : 'සද්දේ නවත්තන්න'} onClick={() => { setMuted(!quiet); setQuiet(!quiet) }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z" fill="currentColor" /><path d={quiet ? 'M15.5 9.5l5 5m0-5l-5 5' : 'M15.5 9q2.5 3 0 6m2.8-8.5q4.6 5.5 0 11'} /></svg>
        </button>
        <button aria-label="ඉවත් වෙන්න" onClick={() => void leave()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 4H6v16h7M10.5 12H20m-3.5-3.5L20.5 12 17 15.5" /></svg>
        </button>
      </header>
      <div className="greeting" key={`greeting-${country}`}>
        {here ? (
          <>
            <button className="toworld" onClick={() => { play('whoosh'); setArrived(null); useWorld.setState({ country: null }) }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>ලෝක සිතියම</button>
            <h1>{here.country.name}</h1>
            <p>{here.won ? 'මේ රට ඉවරයි! තරු වැඩි කරගන්න ආයේ යන්න පුළුවන්' : here.ready ? 'දොර ළඟට යමු. අවසන් අභියෝගය බලාගෙන ඉන්නවා!' : 'අද මොන දූපතටද යන්නේ?'}</p>
          </>
        ) : (
          <>
            <h1>{voyage ? (arrived === null ? 'බලන්න…' : 'යමු!') : `ආයුබෝවන් ${user.name}!`}</h1>
            <p role="status">{voyage ? '' : note || (every ? 'රටවල් ඔක්කොම දිනුවා! ආයේ ඕන රටකට යන්න' : 'අද මොන රටටද යන්නේ?')}</p>
          </>
        )}
        {waiting > 0 && <p className="note">Internet ආවාම ප්‍රතිඵල {waiting}ක් ගුරුවරයාට යනවා. ඒවා මේ device එකේ ආරක්ෂිතයි.</p>}
      </div>
      <Hole shot={country === null ? 'world' : 'map'} />
      {backend.trial && <Rehearsal user={user} standing={standing} hidden={!!voyage || arrived !== null} />}
      {!voyage && !here && (
        <ol className="lessons lands" key="world">
          {standing.map((s, i) => (
            <li key={s.country.id} ref={pin(s.country.id)}>
              <button className={s.open ? '' : 'locked'} onClick={() => enter(i)}>
                <small>රට {s.country.number}</small>
                <strong>{!s.open && <Lock />}{s.country.name}</strong>
                {s.open && <><span className="meter"><i style={{ width: `${(s.done / s.of) * 100}%` }} /></span><span>{s.won ? '✓ ඉවරයි' : `මට්ටම් ${s.done}/${s.of}`}</span></>}
              </button>
            </li>
          ))}
        </ol>
      )}
      {!voyage && here && arrived === null && (
        <ol className="lessons" key={`country-${country}`}>
          {here.country.lessons.map((id) => {
            const { done, of } = levelsIn([id], progress)
            return (
              <li key={id} ref={pin(id)}>
                <button onClick={() => onOpen(id)}>
                  <strong>{LESSONS.find((l) => l.id === id)!.title}</strong>
                  <span className="meter"><i style={{ width: `${(done / of) * 100}%` }} /></span>
                  <span>{done === of ? '✓' : `${done}/${of}`} · ★ {starsIn(id)}</span>
                </button>
              </li>
            )
          })}
          <li ref={pin(here.country.final)}>
            <button className={here.ready ? 'gate' : 'locked'} disabled={!here.ready} onClick={() => onOpen(here.country.final)}>
              <strong>{!here.ready && <Lock />}අවසන් අභියෝගය</strong>
              <span>{here.won ? `✓ ★ ${here.won.stars}` : here.ready ? 'දැන් යමු!' : `තව මට්ටම් ${here.of - here.done}`}</span>
            </button>
          </li>
        </ol>
      )}
      {arrived !== null && (
        <section className="arrival" role="status">
          <h2>අලුත් රටක් ඇරුණා!</h2>
          <p><b>{standing[arrived].country.name}</b>{!standing[arrived - 1]?.won && openings.includes(arrived + 1) && <><br />ගුරුවරයා ඔයාට මේ රට ඇරලා දුන්නා</>}</p>
          {!voyage && <button className="main" onClick={() => { play('tap'); setArrived(null) }}>ගවේෂණය පටන් ගමු</button>}
        </section>
      )}
      {passport && (
        <Passport
          user={user} standing={standing} fresh={passport.fresh}
          onClose={() => {
            if (passport.fresh !== null) saveJourney(user.id, { stamps: [...readJourney(user.id).stamps, passport.fresh + 1] })
            setPassport(null)
          }}
        />
      )}
    </main>
  )
}
