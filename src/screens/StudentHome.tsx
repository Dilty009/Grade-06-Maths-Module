import { useState } from 'react'
import type { StudentUser } from '../backend/types'
import { isMuted, setMuted } from '../lib/sound'
import { ACTIVITIES, LESSONS } from '../practicals/catalog'
import { useApp } from '../store'
import Hole from '../three/Hole'
import { labels } from '../three/world'

/** The map. The islands are 3D; their names are buttons that float in front of them. */
export default function StudentHome({ user, onOpen }: { user: StudentUser; onOpen(): void }) {
  const { progress, waiting, leave } = useApp()
  const [quiet, setQuiet] = useState(isMuted())
  const stars = progress.reduce((sum, p) => sum + p.stars, 0)
  const possible = ACTIVITIES.reduce((sum, a) => sum + a.parts.length * 3, 0)
  return (
    <main className="home">
      <header className="top">
        <span className="badge"><b>★ {stars}</b>{user.classCode}</span>
        <button aria-label={quiet ? 'සද්දේ දාන්න' : 'සද්දේ නවත්තන්න'} onClick={() => { setMuted(!quiet); setQuiet(!quiet) }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z" fill="currentColor" /><path d={quiet ? 'M15.5 9.5l5 5m0-5l-5 5' : 'M15.5 9q2.5 3 0 6m2.8-8.5q4.6 5.5 0 11'} /></svg>
        </button>
        <button onClick={() => void leave()}>ඉවත් වෙන්න</button>
      </header>
      <div className="greeting">
        <h1>ආයුබෝවන් {user.name}!</h1>
        <p>අද මොන දූපතටද යන්නේ?</p>
        {waiting > 0 && <p className="note">Internet ආවාම ප්‍රතිඵල {waiting}ක් ගුරුවරයාට යනවා. ඒවා මේ device එකේ ආරක්ෂිතයි.</p>}
      </div>
      <Hole shot="map" />
      <ol className="lessons">
        {LESSONS.map((lesson) => (
          <li
            key={lesson.id}
            ref={(element) => {
              if (element) labels.set(lesson.id, element)
              else labels.delete(lesson.id)
            }}
          >
            <button disabled={!lesson.open} onClick={onOpen}>
              <strong>{lesson.title}</strong>
              <span>{lesson.open ? `★ ${stars}/${possible}` : 'ළඟදී ම'}</span>
            </button>
          </li>
        ))}
      </ol>
    </main>
  )
}
