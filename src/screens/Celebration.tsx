import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { StudentUser } from '../backend/types'
import { saveCharacter, useCharacter } from '../character'
import { COUNTRIES } from '../countries'
import { GRAND } from '../grand'
import { readJourney, saveJourney } from '../journey'
import { L } from '../lang'
import { still } from '../lib/motion'
import { BAR, march, play } from '../lib/sound'
import { useApp } from '../store'
import Hole from '../three/Hole'
import { ACTS, actAt, gala, type Act } from '../three/parade'
import { layOut } from '../three/places'
import { clearance } from '../three/turtlePath'
import { useWorld } from '../three/world'
import { isGolden, shellOf } from '../turtle/shell'
import { GIRL, wear } from '../wardrobe'
import Certificate from './Certificate'

/** Seen once: the child rides past all countries, reads their name in the stars, and is crowned by the teacher. */
export default function Celebration({ user, onExit }: { user: StudentUser; /** To the spaceship, which waits for the child after the first crowning, or back to the map. */ onExit(on: boolean): void }) {
  const [act, setAct] = useState<Act>('parade')
  const [land, setLand] = useState<number | null>(null)
  const [paper, setPaper] = useState(false)
  const won = useApp((s) => s.progress.find((p) => p.practical === GRAND)?.updatedAt)
  const golden = useApp((s) => isGolden(s.progress))
  const kept = useRef(false)
  const [on] = useState(() => !readJourney(user.id).flown.includes(2))
  const places = useMemo(() => layOut(innerWidth < innerHeight * 1.05), [])

  useLayoutEffect(() => {
    const { lit } = shellOf(useApp.getState().progress)
    useWorld.setState((s) => ({ country: null, dusk: 0.92, lit: places.map((p) => p.id), bridge: 'yes', palace: 'yes', shell: { ...s.shell, lit } }))
    return () => useWorld.setState({ dusk: null })
  }, [places])
  useEffect(() => {
    const timer = setInterval(() => {
      if (!gala.running) return
      setAct(actAt(gala.time))
      const near = COUNTRIES.findIndex((_, i) => clearance(gala, places.filter((p) => p.country === i)) < 4.5)
      if (gala.time > 1.5) setLand(near < 0 ? null : near)
      if (gala.time > ACTS.crowned && !kept.current) {
        // From here on the crown belongs to the child, even if the app is closed now.
        kept.current = true
        const { character } = useCharacter.getState()
        if (character) saveCharacter(user.id, wear(character, 'hat', 'champion'))
        saveJourney(user.id, { lights: true, palace: true, crowned: true })
      }
    }, 120)
    return () => clearInterval(timer)
  }, [places, user.id])
  useEffect(() => {
    if (act !== 'parade' || still) return
    let part = 0
    const next = () => { if (!document.hidden) march(part++) }
    next()
    const timer = setInterval(next, BAR * 1000)
    return () => clearInterval(timer)
  }, [act])

  const skip = () => {
    play('tap')
    gala.time = gala.time < ACTS.stage ? ACTS.stage : Math.max(gala.time, ACTS.lift)
  }
  return (
    <main className="gala">
      <Hole shot="gala">
        {act !== 'end' && <button className="back skip" onClick={skip}>Skip</button>}
        {act === 'parade' && land !== null && <p className="passing" key={land}><strong>✓ {COUNTRIES[land].name}</strong></p>}
        <p className="keys" role="status">{act === 'parade' ? golden ? L('ඔබ රන් කැස්බෑවාගේ පිටේ නැගී, රටවල් තුන වටා ගමන් කරයි', 'You ride on the golden turtle past the three countries') : L('ඔබ කැස්බෑවාගේ පිටේ නැගී, රටවල් තුන වටා ගමන් කරයි', 'You ride on the turtle past the three countries') : L(`අහසේ තරුවලින් ${user.name} යනුවෙන් ලියැවේ. සර් ඔබට ඔටුන්න පළඳවති.`, `The stars write ${user.name} in the sky. Your teacher crowns you.`)}</p>
      </Hole>
      {act === 'end' && (
        <section className="champion">
          <h2>{L('ගණිත ලෝකයේ ශූරයා!', 'Champion of the World of Maths!')}</h2>
          <button className="main" onClick={() => { play('tap'); setPaper(true) }}>{L('මගේ සහතිකය බලමු', 'See my certificate')}</button>
          <button className="quiet" onClick={() => onExit(on)}>{on ? L('මීළඟ ග්‍රහලෝකයට යමු', 'On to the next planet') : L('Map එක වෙත යමු', 'Go to the map')}</button>
        </section>
      )}
      {paper && <Certificate name={user.name} character={useCharacter.getState().character ?? GIRL} won={won ?? new Date().toISOString()} onClose={() => setPaper(false)} />}
    </main>
  )
}
