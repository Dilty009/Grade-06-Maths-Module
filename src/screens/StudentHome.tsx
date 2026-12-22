import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { backend } from '../backend'
import type { StudentUser } from '../backend/types'
import { readTold, saveCharacter, useCharacter } from '../character'
import { countryOf, standings, type Standing } from '../countries'
import { cheer } from '../fx/bus'
import { readJourney, saveJourney } from '../journey'
import { still } from '../lib/motion'
import { isMuted, play, setMuted } from '../lib/sound'
import { ACTIVITIES, LESSONS } from '../practicals/catalog'
import { useApp } from '../store'
import Hole from '../three/Hole'
import { HOPPING } from '../three/Hop'
import { SAILING } from '../three/Voyage'
import { labels, useWorld } from '../three/world'
import { opened, treasureIn, wear } from '../wardrobe'
import Passport from './Passport'
import Rehearsal from './Rehearsal'

const Lock = () => <svg viewBox="0 0 24 24" className="lock" aria-hidden="true"><path d="M7.500 10V7.500a4.500 4.500 0 0 1 9 0V10" /><rect x="5" y="10" width="14" height="10.500" rx="2.500" /></svg>
const titleOf = (id: string) => LESSONS.find((l) => l.id === id)?.title ?? 'අවසන් අභියෝගය'
/** Where in a country there is still something to do. */
const nextStop = ({ isles }: Standing) => (isles.find((i) => i.open && i.done < i.of) ?? isles[0]).id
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
  const hop = useWorld((s) => s.hop)
  const chest = useWorld((s) => s.chest)
  const mine = useCharacter((s) => s.character)
  const [quiet, setQuiet] = useState(isMuted())
  const [note, setNote] = useState('')
  const [passport, setPassport] = useState<{ fresh: number | null } | null>(null)
  /** The country that has just opened, while it is being announced. */
  const [arrived, setArrived] = useState<number | null>(null)
  const timers = useRef<number[]>([])
  const standing = standings(progress, openings)
  const stars = progress.reduce((sum, p) => sum + p.stars, 0)
  const fresh = opened(readTold(user.id).seen, stars).length > 0
  const state = standing.map((s) => `${+s.open}${+s.ready}${+!!s.won}${s.isles.map((i) => +i.open)}`).join()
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

  const walk = useCallback((to: string, before: string) => {
    const { island } = useWorld.getState()
    const from = countryOf(island) === countryOf(to) && island !== to ? island : before
    const after = (seconds: number, work: () => void) => timers.current.push(window.setTimeout(work, still ? 0 : seconds * 1000))
    setNote('')
    useWorld.setState({ island: from, hop: { from, to, step: 'lock' } })
    // Time for the clouds to part after a lesson.
    after(2.2, () => {
      useWorld.setState((s) => ({ isles: [...s.isles, to], hop: { from, to, step: 'break' } }))
      play('boom')
      cheer(1)
    })
    after(3.5, () => {
      useWorld.setState({ hop: { from, to, step: 'walk' } })
      play('whoosh')
    })
    after(3.5 + HOPPING, () => {
      saveJourney(user.id, { isles: [...readJourney(user.id).isles, to] })
      useWorld.setState({ hop: null, island: to })
      play('done')
      cheer(2)
    })
  }, [user.id])

  // Keeps the 3D map in step with the results, and celebrates what is new: first the stamp, then the next country, then the treasure of an island
  // and the way to the next one.
  useLayoutEffect(() => {
    if (useWorld.getState().voyage || useWorld.getState().hop || useWorld.getState().chest) return
    // A country where the child has already played is nothing new, for example on another device.
    const played = standing.filter((s) => s.done > 0).map((s) => s.country.number)
    const given = standing.flatMap((s) => s.isles.filter((i) => i.given).map((i) => i.id))
    const known = readJourney(user.id)
    saveJourney(user.id, { opened: [...new Set([...known.opened, ...played])], isles: [...new Set([...known.isles, ...given])] })
    const told = readJourney(user.id)
    useWorld.setState({ open: standing.map((s) => s.open && told.opened.includes(s.country.number)), isles: standing.flatMap((s) => s.isles.filter((i) => i.open && told.isles.includes(i.id)).map((i) => i.id)) })
    if (passport) return
    const stamp = standing.findIndex((s) => s.won && !told.stamps.includes(s.country.number))
    if (stamp >= 0) return setPassport({ fresh: stamp })
    const news = standing.findLastIndex((s) => s.open && !told.opened.includes(s.country.number))
    if (news < 0) {
      if (country === null || arrived !== null) return
      const { isles } = standing[country]
      const prize = isles.find((i) => i.done === i.of && treasureIn(i.id) && !told.chests.includes(i.id))
      if (prize) {
        play('horn')
        return useWorld.setState({ island: prize.id, chest: { isle: prize.id, open: false } })
      }
      const next = isles.findIndex((i) => i.open && !told.isles.includes(i.id))
      if (next > 0) walk(isles[next].id, isles[next - 1].id)
      return
    }
    // With two new countries at once, the child sails to the last one.
    saveJourney(user.id, { opened: standing.filter((s, i) => s.open && i !== news).map((s) => s.country.number) })
    sail(news)
    // `state` stands for everything in `standing` that matters here.
  }, [state, passport, user.id, sail, walk, country, arrived, hop, chest]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    // At the start the child stands where there is still something to do.
    if (useWorld.getState().country === null && !useWorld.getState().voyage) {
      useWorld.setState({ island: nextStop(standing.findLast((s) => s.open)!) })
    }
    return () => {
      timers.current.forEach(clearTimeout)
      useWorld.setState({ voyage: null, hop: null, chest: null })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const enter = (i: number) => {
    const { open } = standing[i]
    if (!open) {
      play('wrong')
      const before = standing[i - 1]
      const left = before.of - before.done
      return setNote(`තාම lock. ${before.country.name} රටේ ${left ? `තව මට්ටම් ${left}කුයි අවසන් අභියෝගයයි` : 'අවසන් අභියෝගය'} ඉතුරුයි.`)
    }
    play('whoosh')
    setNote('')
    if (countryOf(useWorld.getState().island) !== i) useWorld.setState({ island: nextStop(standing[i]) })
    useWorld.setState({ country: i })
  }
  const treasure = chest && treasureIn(chest.isle)
  const openChest = () => {
    useWorld.setState({ chest: { ...chest!, open: true } })
    play('boom')
    cheer(3)
  }
  const keep = (now: boolean) => {
    play(now ? 'found' : 'tap')
    if (now && mine) saveCharacter(user.id, wear(mine, treasure!.slot, treasure!.item.id))
    saveJourney(user.id, { chests: [...readJourney(user.id).chests, chest!.isle] })
    useWorld.setState({ chest: null })
  }
  const visit = (index: number) => {
    const { isles } = here!
    if (isles[index].open) return onOpen(isles[index].id)
    play('wrong')
    const left = isles.slice(0, index).findLast((i) => i.done < i.of)!
    setNote(index === isles.length - 1 ? `තාම lock. මේ රටේ තව මට්ටම් ${here!.of - here!.done}ක් ඉතුරුයි.` : `තාම lock. "${titleOf(left.id)}" දූපතේ තව මට්ටම් ${left.of - left.done}ක් ඉතුරුයි.`)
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
            <button className="toworld" disabled={!!hop || !!chest} onClick={() => { play('whoosh'); setNote(''); setArrived(null); useWorld.setState({ country: null }) }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>ලෝක සිතියම</button>
            <h1>{here.country.name}</h1>
            <p role="status">{chest ? `"${titleOf(chest.isle)}" දූපත ඉවරයි!` : hop ? (hop.step === 'lock' ? 'බලන්න…' : `අලුත් දූපතක් ඇරුණා: ${titleOf(hop.to)}`) : note || (here.won ? 'මේ රට ඉවරයි! තරු වැඩි කරගන්න ආයේ යන්න පුළුවන්' : here.ready ? 'දොර ළඟට යමු. අවසන් අභියෝගය බලාගෙන ඉන්නවා!' : 'අද මොන දූපතටද යන්නේ?')}</p>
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
      {treasure ? (
        <section className="treasure" role="status" key={`${chest.isle}${chest.open}`}>
          {chest.open ? (
            <>
              <h2>{treasure.item.name}!</h2>
              <p>මේක දිනාගන්න පුළුවන් මේ දූපත ඉවර කරලා විතරයි.</p>
              <div><button className="main" onClick={() => keep(true)}>දැන් ම දාගන්න</button><button className="quiet" onClick={() => keep(false)}>පස්සේ</button></div>
            </>
          ) : <><h2>නිධන් පෙට්ටියක්!</h2><div><button className="main" onClick={openChest}>අරින්න</button></div></>}
        </section>
      ) : backend.trial && <Rehearsal user={user} standing={standing} country={country} hidden={!!voyage || !!hop || arrived !== null} />}
      {!voyage && !here && (
        <ol className="lessons lands" key="world">
          {standing.map((s, i) => (
            <li key={s.country.id} ref={pin(s.country.id)}>
              <button className={s.open ? '' : 'locked'} onClick={() => enter(i)}>
                <small>රට {s.country.number}</small>
                <strong>{!s.open && <Lock />}{s.country.name}</strong>
                {s.open && <><span className="meter"><i style={{ width: `${(s.done / s.of) * 100}%` }} /></span><span>{s.won ? '✓ ඉවරයි' : `මට්ටම් ${s.done}/${s.of}`}{s.isles.some((i) => i.done === i.of && treasureIn(i.id) && !readJourney(user.id).chests.includes(i.id)) && ' 🎁'}</span></>}
              </button>
            </li>
          ))}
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
