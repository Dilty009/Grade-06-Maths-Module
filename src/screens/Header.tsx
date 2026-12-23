import { useState } from 'react'
import type { StudentUser } from '../backend/types'
import { readTold, useCharacter } from '../character'
import { travel } from '../fx/travel'
import { changeMedium, EN, L } from '../lang'
import { canVibrate } from '../lib/haptics'
import { isMuted, play, setMuted } from '../lib/sound'
import { useApp } from '../store'
import { starsOf } from '../turtle/shell'
import { opened } from '../wardrobe'

/** The row of buttons above the planets and the map. */
export default function Header({ user, onNote, onCharacter, onPassport }: { user: StudentUser; onNote(note: string): void; onCharacter(): void; onPassport?(): void }) {
  const { progress, leave } = useApp()
  const [quiet, setQuiet] = useState(isMuted())
  const stars = starsOf(progress)
  const fresh = opened(readTold(user.id).seen, stars, useCharacter((s) => s.character?.body) ?? 'girl').length > 0
  const shakes = canVibrate()
  const hush = () => {
    setMuted(!quiet)
    setQuiet(!quiet)
    play('place')
    // On a computer the picture on the button says it all.
    if (shakes) onNote(quiet ? L('Sound සහ vibration on', 'Sound and vibration are on') : L('Sound සහ vibration off', 'Sound and vibration are off'))
  }
  const heard = shakes ? L('Sound සහ vibration', 'the sound and vibration') : L('Sound', 'the sound')
  return (
    <header className="top">
      <span className="badge"><b>★ {stars}</b><i>{user.classCode}</i></span>
      <button className="dress" aria-label={fresh ? L('මගේ චරිතය. අලුත් දේවල් තියෙනවා', 'My character. There are new things') : L('මගේ චරිතය', 'My character')} onClick={onCharacter}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.2" /><path d="M4.5 20.5q0-6.5 7.5-6.5t7.5 6.5" /></svg>
        <span>{L(<><i>මගේ </i>චරිතය</>, <><i>My </i>Character</>)}</span>{fresh && <b className="fresh" />}
      </button>
      {onPassport && <button aria-label="Passport" onClick={() => { play('tap'); onPassport() }}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.500" /><circle cx="12" cy="10.500" r="3.500" /><path d="M9 17.500h6M8.500 10.500h7" /></svg>
      </button>}
      <button className="tongue" lang={L('en', 'si')} aria-label={L('Change to English medium', 'සිංහල medium එකට මාරු වෙන්න')} onClick={() => changeMedium(EN ? 'si' : 'en')}>{L('EN', 'සිං')}</button>
      <button aria-label={quiet ? L(`${heard} on කරන්න`, `Turn ${heard} on`) : L(`${heard} off කරන්න`, `Turn ${heard} off`)} onClick={hush}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z" fill="currentColor" /><path d={quiet ? 'M15.5 9.5l5 5m0-5l-5 5' : 'M15.5 9q2.5 3 0 6m2.8-8.5q4.6 5.5 0 11'} /></svg>
      </button>
      <button aria-label={L('Logout', 'Log out')} onClick={() => travel(() => void leave())}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 4H6v16h7M10.5 12H20m-3.5-3.5L20.5 12 17 15.5" /></svg>
      </button>
    </header>
  )
}
