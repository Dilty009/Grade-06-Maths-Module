import { useState } from 'react'
import type { StudentUser } from '../backend/types'
import { isMuted, setMuted } from '../lib/sound'
import { LESSONS, PLACE_VALUE_CARDS } from '../practicals/catalog'
import { CARD_SETS } from '../practicals/place-value/logic'
import { useApp } from '../store'

export default function StudentHome({ user, onOpen }: { user: StudentUser; onOpen(): void }) {
  const { progress, waiting, leave } = useApp()
  const [quiet, setQuiet] = useState(isMuted())
  const stars = progress.filter((p) => p.practical === PLACE_VALUE_CARDS).reduce((sum, p) => sum + p.stars, 0)
  return (
    <main className="page">
      <header className="top">
        <span>{user.name} · {user.classCode}</span>
        <button onClick={() => { setMuted(!quiet); setQuiet(!quiet) }}>{quiet ? 'සද්දේ දාන්න' : 'සද්දේ නවත්තන්න'}</button>
        <button onClick={() => void leave()}>ඉවත් වෙන්න</button>
      </header>
      <h1>ආයුබෝවන් {user.name}!</h1>
      <p className="lead">අද මොකක්ද හොයාගන්නේ?</p>
      {waiting > 0 && <p className="note">Internet ආවාම ප්‍රතිඵල {waiting}ක් ගුරුවරයාට යනවා. ඒවා මේ device එකේ ආරක්ෂිතයි.</p>}
      <ol className="lessons">
        {LESSONS.map((lesson) => (
          <li key={lesson.id}>
            <button disabled={!lesson.open} onClick={onOpen}>
              <small>{lesson.module}</small>
              <strong>{lesson.title}</strong>
              <span>{lesson.open ? `තරු ${stars}/${CARD_SETS.length * 3}` : 'ළඟදී ම'}</span>
            </button>
          </li>
        ))}
      </ol>
    </main>
  )
}
