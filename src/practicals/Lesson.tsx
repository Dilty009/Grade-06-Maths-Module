import { L } from '../lang'
import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { play } from '../lib/sound'
import { Stars } from '../screens/ui'
import { forgetSlips, useApp } from '../store'
import Hole from '../three/Hole'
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
      </div>
    </main>
  )
}
