import { L } from '../lang'
import { useEffect } from 'react'
import { Logo, TAG } from '../brand/Logo'
import type { StudentUser } from '../backend/types'
import type { Standing } from '../countries'
import { cheer } from '../fx/bus'
import { feel, play } from '../lib/sound'
import type { Seal } from '../turtle/shell'

const INKS = ['#1f8a4c', '#b8590c', '#6a3fb5']
const day = (time: string) => {
  const d = new Date(time)
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
}

/** The mark of a finished country: round, eight-sided or with a wavy edge. */
function Stamp({ index, won }: { index: number; won: string }) {
  const edge = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2 + (index === 1 ? Math.PI / 8 : 0)
    const r = index === 2 ? 55 + Math.cos(a * 12) * 3 : index === 1 ? 54 / Math.cos(((a + Math.PI / 8) % (Math.PI / 4)) - Math.PI / 8) : 57
    return `${(60 + Math.cos(a) * r).toFixed(1)},${(60 + Math.sin(a) * r).toFixed(1)}`
  }).join(' ')
  return (
    <svg viewBox="-2 -2 124 124" aria-hidden="true" style={{ color: INKS[index % 3] }}>
      <polygon points={edge} className="line thick" /><circle cx="60" cy="60" r="44" className="line" />
      <path d="M60 24l6.500 13.200 14.500 2.100-10.500 10.200 2.500 14.500L60 57.200 47 64l2.500-14.500L39 39.300l14.500-2.100z" />
      <text x="60" y="80">{day(won)}</text>
    </svg>
  )
}

/** The mark of the turtle, seen from above. */
function TurtleStamp({ won }: { won: string }) {
  return (
    <svg viewBox="-2 -2 124 124" aria-hidden="true" style={{ color: '#a87400' }}>
      <circle cx="60" cy="60" r="57" className="line thick" strokeDasharray="9 4" />
      <g transform="translate(60 48)">
        <ellipse cy="-28" rx="7" ry="8.500" className="full" />
        {[[-25, -15, -40], [25, -15, 40], [-22, 17, 40], [22, 17, -40]].map(([x, y, turn]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx="11" ry="5" transform={`rotate(${-turn} ${x} ${y})`} className="full" />)}
        <circle r="24" className="full" />
        {[-12, 0, 12].flatMap((x) => [-12, 0, 12].map((y) => <rect key={`${x}${y}`} x={x - 4.5} y={y - 4.5} width="9" height="9" rx="2" className="bare" />))}
      </g>
      <text x="60" y="95">{day(won)}</text>
    </svg>
  )
}

/** A closed passport: a globe in gold on the cover, and the pages showing at the edge. */
function Booklet() {
  return (
    <svg className="booklet" viewBox="0 0 76 100" aria-hidden="true">
      <rect x="8" y="5" width="66" height="93" rx="8" fill="#5e1622" />
      <rect x="6" y="4" width="66" height="91" rx="7" fill="#fff6dc" />
      <path d="M8 93.5h60M8 91h62" stroke="#d8c79a" fill="none" />
      <path d="M8 2h54a8 8 0 0 1 8 8v71a8 8 0 0 1-8 8H8a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6z" fill="#b02f3f" />
      <path d="M8 2h3v87H8a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6z" fill="#8a2231" />
      <g fill="none" stroke="#ffd65a" strokeWidth="2.6" strokeLinecap="round">
        <circle cx="40.5" cy="36" r="20" />
        <ellipse cx="40.5" cy="36" rx="8.5" ry="20" />
        <path d="M20.5 36h40M23.5 26h34M23.5 46h34" />
      </g>
      <text x="40.5" y="76" textLength="46" lengthAdjust="spacingAndGlyphs">PASSPORT</text>
    </svg>
  )
}

/** The child's passport. `fresh` is a stamp that falls on the page now. */
export default function Passport({ user, standing, seal, fresh, champion, onCertificate, onClose }: { user: StudentUser; standing: Standing[]; seal: Seal | null; /** The number of a country, or the turtle. */ fresh: number | 'turtle' | null; /** The grand challenge is won, so there is a certificate to look at. */ champion: boolean; onCertificate?(): void; onClose(): void }) {
  useEffect(() => {
    if (fresh === null) return
    const timer = setTimeout(() => {
      play('boom')
      feel('stamp')
      cheer(2)
    }, 900)
    return () => clearTimeout(timer)
  }, [fresh])
  const every = standing.every((s) => s.won)
  return (
    <div className="veil">
      <section className="passport" role="dialog" aria-modal="true" aria-label="Passport">
        <header>
          <Booklet />
          <div><small>{L('ගණිත ලෝකයේ passport එක', 'Passport of the World of Maths')}</small><h2>{user.name}</h2></div>
        </header>
        <ul>
          {standing.map(({ country, won, done, of }, i) => (
            <li key={country.id} className={won ? (fresh === i ? 'stamped fresh-stamp' : 'stamped') : ''}>
              <span>{won ? <Stamp index={i} won={won.updatedAt} /> : <i>?</i>}</span>
              <strong>{country.name}</strong>
              <small>{won ? L('නිම කර ඇත!', 'Finished!') : done === of ? L('අවසන් අභියෝගය ඉතිරි ය', 'The final challenge is left') : `Levels ${done}/${of}`}</small>
            </li>
          ))}
          {seal && (
            <li className={`seal ${seal.won ? (fresh === 'turtle' ? 'stamped fresh-stamp' : 'stamped') : ''}`}>
              <span>{seal.won ? <TurtleStamp won={seal.won} /> : <i>?</i>}</span>
              <strong>{L('කැස්බෑවාගේ රහස', 'The secret of the turtle')}</strong>
              <small>{seal.won ? L('සොයා ගෙන ඇත!', 'Found!') : L(`කොටු ${seal.lit}/9`, `Cells ${seal.lit}/9`)}</small>
            </li>
          )}
        </ul>
        <div className="brand"><Logo /><span>{TAG}</span></div>
        {every && <p className="notice">{champion ? L('ඔබ ගණිත ලෝකයේ ශූරයා ය!', 'You are the Champion of the World of Maths!') : L(<>රටවල් {standing.length} ම ජය ගෙන ඇත! ඔබ ගණිත ලෝකයේ ගවේෂකයෙකි.</>, <>You won all {standing.length} countries! You are an explorer of the World of Maths.</>)}</p>}
        {champion && <button className="quiet paper" onClick={() => { play('tap'); onCertificate?.() }}>{L('මගේ සහතිකය', 'My certificate')}</button>}
        <button className="main" autoFocus onClick={() => { play('tap'); onClose() }}>{typeof fresh === 'number' && !every ? L('ගමන දිගට ම යමු', 'Continue the journey') : 'OK'}</button>
      </section>
    </div>
  )
}
