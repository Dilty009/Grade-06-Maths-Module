import { useState } from 'react'
import type { Opening, Progress } from '../backend/types'
import { COUNTRIES, standings } from '../countries'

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
  return (
    <section className="card">
      <h2>රටවල්</h2>
      <ul className="landlist">
        {countriesOf(studentId, progress, openings).map(({ country, open, won, done, of }) => {
          const forClass = has(openings, null, country.number)
          const forChild = has(openings, studentId, country.number)
          return (
            <li key={country.id}>
              <span>
                <strong>{country.number}. {country.name}</strong>
                <small>{won ? 'ඉවරයි, stamp එක ලැබුණා' : !open ? 'තාම lock' : `ඇරලා. මට්ටම් ${done}/${of}`}{!won && (forClass ? '. පන්තියට ම ඔයා ඇරියා' : forChild ? '. ඔයා ඇරියා' : '')}</small>
              </span>
              {forChild ? <button className="quiet" disabled={busy} onClick={() => onOpening({ studentId, country: country.number }, false)}>ආයේ lock කරන්න</button>
                : !open && <button className="quiet" disabled={busy} onClick={() => onOpening({ studentId, country: country.number }, true)} aria-label={`${country.name}, ${name}ට අරින්න`}>අරින්න</button>}
            </li>
          )
        })}
      </ul>
      <p className="note">ඔයා ඇරියාම ඒ රටේ පාඩම් දූපත් ඔක්කොම එකපාර ඇරෙනවා. Lock කළත් ළමයා දැනටමත් පටන් ගත්ත රටක් වැහෙන්නේ නැහැ.</p>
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
      <div><h3>රට {number}: {name}</h3><small>{open ? 'පන්තියට ම ඇරලා' : `ළමයි ${children}න් ${reached}කට ඇරලා`}</small></div>
      {index > 0 && children > 0 && !asking && (open
        ? <button className="quiet" disabled={busy} onClick={() => set(false)}>ආයේ lock කරන්න</button>
        : reached < children && <button className="quiet" disabled={busy} onClick={() => setAsking(true)}>පන්තියට ම අරින්න</button>)}
      {asking && (
        <div className="asking">
          <p>කලින් රට ඉවර නොකළ ළමයින්ටත් මේ රටට යන්න පුළුවන් වෙනවා. පාඩම් දූපත් ඔක්කොම එකපාර ඇරෙනවා.</p>
          <button className="main" disabled={busy} onClick={() => set(true)}>ඔව්, අරින්න</button><button className="quiet" onClick={() => setAsking(false)}>එපා</button>
        </div>
      )}
    </header>
  )
}
