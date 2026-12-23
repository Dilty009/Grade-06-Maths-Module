import { count, L } from '../lang'
import { useState } from 'react'
import type { Opening, Progress } from '../backend/types'
import { COUNTRIES, standings } from '../countries'
import { Stars } from '../screens/ui'
import { WORLDS } from '../worlds'
import { GRAND_LABEL, grandOf } from '../grand'

export interface OpeningsProps {
  openings: Opening[]
  busy: boolean
  onOpening(opening: Opening, open: boolean): void
}
const has = (openings: Opening[], studentId: string | null, country: number) => openings.some((o) => o.studentId === studentId && o.country === country)

/** Which countries a child can visit, in the same way as the child's own map works it out. */
export const countriesOf = (studentId: string, progress: Progress[], openings: Opening[]) =>
  standings(progress, openings.filter((o) => !o.studentId || o.studentId === studentId).map((o) => o.country))

/** How far one child has come on the map, with a button to open a country early. */
export function ChildCountries({ studentId, name, progress, openings, busy, onOpening }: OpeningsProps & { studentId: string; name: string; progress: Progress[] }) {
  const crown = grandOf(countriesOf(studentId, progress, openings), progress)
  return (
    <section className="card">
      <h2>{WORLDS[0].name}{L(': රටවල්', ': countries')}</h2>
      <ul className="landlist">
        {countriesOf(studentId, progress, openings).map(({ country, open, won, done, of }) => {
          const forClass = has(openings, null, country.number)
          const forChild = has(openings, studentId, country.number)
          return (
            <li key={country.id}>
              <span>
                <strong>{country.number}. {country.name}</strong>
                <small>{won ? L('ඉවරයි, stamp එක ලැබුණා', 'Finished, stamp received') : !open ? L('තාම lock', 'Still locked') : `Open. Levels ${done}/${of}`}{!won && (forClass ? L('. පන්තියට ම ඔයා unlock කළා', '. You opened it for the class') : forChild ? L('. ඔයා unlock කළා', '. You opened it') : '')}</small>
              </span>
              {won && <Stars count={won.stars} />}
              {forChild ? <button className="quiet" disabled={busy} onClick={() => onOpening({ studentId, country: country.number }, false)}>{L('ආයේ lock කරන්න', 'Lock again')}</button>
                : !open && <button className="quiet" disabled={busy} onClick={() => onOpening({ studentId, country: country.number }, true)} aria-label={L(`${country.name}, ${name}ට unlock කරන්න`, `Open ${country.name} for ${name}`)}>{L('Unlock', 'Open')}</button>}
            </li>
          )
        })}
        {crown.open && <li><span><strong>{GRAND_LABEL}</strong><small>{crown.won ? L('දිනුවා, ඔටුන්නයි සහතිකයයි ලැබුණා', 'Won, crown and certificate received') : L('රටවල් තුන ම දිනුවා. මේක තාම ඉතුරුයි', 'All three countries are won. This one is left')}</small></span>{crown.won && <Stars count={crown.won.stars} />}</li>}
        {WORLDS.map((w) => !w.last && <li key={w.name} className="later"><span><strong>{w.name}</strong><small>{L('පොත ආවාම එනවා', 'Comes with the new textbook')}</small></span></li>)}
      </ul>
      <p className="note">{L('ඔයා unlock කළාම ඒ රටේ පාඩම් දූපත් ඔක්කොම එකපාර open වෙනවා. Lock කළත් ළමයා දැනටමත් පටන් ගත්ත රටක් lock වෙන්නේ නැහැ.', 'When you open a country, all its lesson islands open at once. Locking it again does not close a country where the student has already started.')}</p>
    </section>
  )
}

/** Above the lessons of a country: how many children are there, and a button to open it for everyone. */
export function CountryHead({ index, reached, children, openings, busy, onOpening }: OpeningsProps & { index: number; reached: number; children: number }) {
  const [asking, setAsking] = useState(false)
  const { number, name } = COUNTRIES[index]
  const open = has(openings, null, number)
  const set = (to: boolean) => {
    setAsking(false)
    onOpening({ studentId: null, country: number }, to)
  }
  return (
    <header className="landhead">
      <div><h3>{L(<>රට {number}: {name}</>, <>Country {number}: {name}</>)}</h3><small>{open ? L('පන්තියට ම open', 'Open for the whole class') : L(`ළමයි ${children}න් ${reached}කට open`, `Open for ${reached} of ${count(children, 'students')}`)}</small></div>
      {index > 0 && children > 0 && !asking && (open
        ? <button className="quiet" disabled={busy} onClick={() => set(false)}>{L('ආයේ lock කරන්න', 'Lock again')}</button>
        : reached < children && <button className="quiet" disabled={busy} onClick={() => setAsking(true)}>{L('පන්තියට ම unlock කරන්න', 'Open for the class')}</button>)}
      {asking && (
        <div className="asking">
          <p>{L('කලින් රට ඉවර නොකළ ළමයින්ටත් මේ රටට යන්න පුළුවන් වෙනවා. පාඩම් දූපත් ඔක්කොම එකපාර open වෙනවා.', 'Students who have not finished the country before can also go to this one. All its lesson islands open at once.')}</p>
          <button className="main" disabled={busy} onClick={() => set(true)}>{L('ඔව්, unlock කරන්න', 'Yes, open it')}</button><button className="quiet" onClick={() => setAsking(false)}>Cancel</button>
        </div>
      )}
    </header>
  )
}
