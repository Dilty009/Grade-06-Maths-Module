import { L } from '../lang'
import { useContext, useEffect } from 'react'
import type { ReactNode } from 'react'
import { countryOf, levelsIn, standings } from '../countries'
import { grandOf } from '../grand'
import { readJourney } from '../journey'
import { play } from '../lib/sound'
import GoOn, { ToTreasure } from '../screens/GoOn'
import { Stars } from '../screens/ui'
import { forgetSlips, useApp } from '../store'
import Hole from '../three/Hole'
import { nextStop, treasureWaits, WaysOut } from '../way'
import { ACTIVITIES } from './catalog'

export interface Section {
  /** The id of an activity in the catalog. */
  id: string
  tone: 'green' | 'gold' | 'blue' | 'rose' | 'violet' | 'teal'
  art: ReactNode
  title: string
  about: string
  /** For levels with longer names than a number. */
  names?: string[]
}

/** Stays in sight below the list of a finished island: first to the treasure, and later to what comes next. */
function Finished({ lesson }: { lesson: string }) {
  const { user, progress, openings } = useApp()
  const { toMap, toIsle } = useContext(WaysOut)
  if (!user) return null
  const here = countryOf(lesson)
  const standing = standings(progress, openings)
  const stop = nextStop(standing, grandOf(standing, progress), here)
  const { chests, isles } = readJourney(user.id)
  const waits = treasureWaits(lesson, progress, chests)
  if (!waits && !stop) return null
  const go = () => {
    if (stop!.kind === 'grand') return toMap(null)
    if (stop!.kind === 'country') return toMap(stop!.country, stop!.id)
    // The map shows how an island opens. Once that was seen, the way is short.
    if (isles.includes(stop!.id)) toIsle(stop!.id, here)
    else toMap(here, lesson)
  }
  return (
    <div className="onward">
      <p>✓ {L('ඔයා මේ දූපත ඉවර කළා!', 'You have finished this island!')}</p>
      {waits ? <ToTreasure onClick={() => toMap(here, lesson)} /> : <GoOn stop={stop!} standing={standing} onClick={go} />}
    </div>
  )
}

/** The list of activities of one lesson, with the stars won. */
export default function Lesson({ title, sections, onPick, onExit }: {
  title: string; sections: Section[]; onPick(activity: string, index: number): void; onExit(): void
}) {
  const progress = useApp((s) => s.progress)
  const stars = (practical: string, part: string) =>
    progress.find((p) => p.practical === practical && p.part === part)?.stars ?? 0
  useEffect(forgetSlips, [])
  const activities = sections.map((section) => ({ ...section, parts: ACTIVITIES.find((a) => a.id === section.id)!.parts }))
  // The first level without stars is the one to try next.
  const next = activities.flatMap((a) => a.parts.map((p) => ({ id: a.id, part: p.id }))).find((l) => !stars(l.id, l.part))
  const { lesson } = ACTIVITIES.find((a) => a.id === sections[0].id)!
  const levels = levelsIn([lesson], progress)
  return (
    <main className="practical lesson">
      <Hole shot="lesson"><button className="back over" onClick={onExit}>{L('Map එකට', 'To the map')}</button></Hole>
      <div className="panel">
        <h1>{title}</h1>
        {activities.map((a) => (
          <section key={a.id} className={`activity ${a.tone}`}>
            {a.art}
            <h2>{a.title}</h2>
            <p>{a.about}</p>
            <div className={a.names ? 'levels names' : 'levels'}>
              {a.parts.map((part, index) => {
                const won = stars(a.id, part.id)
                const suggested = next?.id === a.id && next.part === part.id
                return (
                  <button key={part.id} className={`level ${won ? 'won' : ''} ${suggested ? 'next' : ''}`} onClick={() => { play('tap'); onPick(a.id, index) }}>
                    <strong>{a.names?.[index] ?? part.id}</strong>
                    <Stars count={won} />
                  </button>
                )
              })}
            </div>
          </section>
        ))}
        {levels.done === levels.of && <Finished lesson={lesson} />}
      </div>
    </main>
  )
}
