import { useState } from 'react'
import type { Progress } from '../backend/types'
import { COUNTRIES } from '../countries'
import { GRAND_LABEL, grandOf } from '../grand'
import { count, L } from '../lang'
import Certificate from '../screens/Certificate'
import { WORLDS } from '../worlds'
import { countriesOf, type OpeningsProps } from './Countries'
import { Avatar, Icon } from './parts'
import { journeyOf, type About, type Results } from './summary'

/** What a term looks like to the children: a planet with a sea, with a jungle, and with fire. */
export function Globe({ index }: { index: number }) {
  const [light, deep, land] = [['#7fe0ee', '#0f78b4', '#7ccf5a'], ['#8ddc62', '#1c6b35', '#2bb5b0'], ['#7a4040', '#33191f', '#ff8a2c']][index]
  return (
    <svg className="globe" viewBox="0 0 48 48" aria-hidden="true">
      <defs><radialGradient id={`globe${index}`} cx=".35" cy=".3" r=".8"><stop stopColor={light} /><stop offset="1" stopColor={deep} /></radialGradient></defs>
      <circle cx="24" cy="24" r="21" fill={`url(#globe${index})`} />
      {index === 2 ? <path d="M9 17l8 5 3 9 10 2 8-7M17 22l9-9 9 3M20 31l-4 9M26 13l-2-8" fill="none" stroke={land} strokeWidth="2.4" strokeLinejoin="round" />
        : index === 1 ? <path d="M4 26q9-6 19-1t21-3" fill="none" stroke={land} strokeWidth="4" />
          : <g fill={land} stroke="#ffe3a0" strokeWidth="1.800"><ellipse cx="17" cy="17" rx="6.500" ry="4" /><ellipse cx="31" cy="24" rx="7" ry="4.500" /><ellipse cx="17" cy="32" rx="5.500" ry="3.500" /></g>}
    </svg>
  )
}

const WAITING = L('පොත ආවාම මෙතනට එනවා. ළමයින්ට පේන්නේ lock වෙලා.', 'Comes with the new textbook. The students see it locked.')

/** The heading of a term. A term without a book is only named. */
export const TermHead = ({ index }: { index: number }) => (
  <header className={`termhead ${WORLDS[index].last ? '' : 'later'}`}><Globe index={index} /><div><h2>{WORLDS[index].name}</h2>{!WORLDS[index].last && <small>{WAITING}</small>}</div></header>
)

const steps = () => [
  ...COUNTRIES.map((c) => ({ key: c.id, icon: String(c.number), name: c.name })),
  { key: 'grand', icon: '🏰', name: GRAND_LABEL }, { key: 'won', icon: '👑', name: L('ශූරයෝ', 'Champions') },
]
const FACES = 4

/** Where everyone is on the way through the first planet. Each step opens to show the names. */
export function ClassJourney({ children, results, openings, onChild }: Pick<OpeningsProps, 'openings'> & { children: About[]; results: Results; onChild(id: string): void }) {
  const at = children.map((child) => ({ child, step: journeyOf(countriesOf(child.student.id, results[child.student.id] ?? [], openings), results[child.student.id] ?? []) }))
  const fresh = at.filter((a) => !a.step).length
  return (
    <section className="card way" aria-label={L('පන්තිය දැන් ඉන්නේ කොහෙද?', 'Where is the class now?')}>
      <header><Globe index={0} /><div><h2>{L('පන්තිය දැන් ඉන්නේ කොහෙද?', 'Where is the class now?')}</h2><small>{WORLDS[0].name}</small></div></header>
      {steps().map(({ key, icon, name }) => {
        const here = at.filter((a) => a.step === key)
        const line = (
          <>
            <i className="stop" aria-hidden="true">{icon}</i>
            <strong>{name}</strong>
            <span className="faces-here" aria-hidden="true">{here.slice(0, FACES).map(({ child }) => <Avatar key={child.student.id} {...child.student} />)}</span>
            <b aria-label={count(here.length, 'students')}>{here.length}</b>
          </>
        )
        if (!here.length) return <div key={key} className="step-row none">{line}</div>
        return (
          <details key={key}>
            <summary className="step-row">{line}<Icon name="next" /></summary>
            <ul className="people">
              {here.map(({ child }) => <li key={child.student.id}><button onClick={() => onChild(child.student.id)}><Avatar {...child.student} /><span><strong>{child.student.name}</strong></span><b>★ {child.stars}</b><Icon name="next" /></button></li>)}
            </ul>
          </details>
        )
      })}
      {fresh > 0 && <p className="note">{L(`තව ළමයි ${fresh}ක් තාම පටන් ගත්තේ නැහැ.`, `${count(fresh, 'students')} ${fresh === 1 ? 'has' : 'have'} not started yet.`)}</p>}
    </section>
  )
}

/** Below the countries of the term: who can play the grand challenge, and who has won it. */
export function GrandHead({ children, results, openings }: Pick<OpeningsProps, 'openings'> & { children: About[]; results: Results }) {
  const all = children.map((c) => grandOf(countriesOf(c.student.id, results[c.student.id] ?? [], openings), results[c.student.id] ?? []))
  const open = all.filter((g) => g.open).length, won = all.filter((g) => g.won).length
  return (
    <>
      <header className="landhead"><div><h3>👑 {GRAND_LABEL}</h3><small>{L(`ළමයි ${children.length}න් ${open}කට open`, `Open for ${open} of ${count(children.length, 'students')}`)}</small></div></header>
      <p className="card">{won ? L(`ළමයි ${won}ක් දිනලා ඔටුන්න ගත්තා.`, `${count(won, 'students')} won it and got the crown.`) : L('තාම කවුරුත් දිනලා නැහැ.', 'Nobody has won it yet.')} <small>{L('රටවල් තුනේ ම අවසන් අභියෝග දිනුවාම මේක open වෙනවා. ප්‍රශ්න 12යි, මුළු වාරෙන් ම.', 'It opens when the final challenges of all three countries are won. 12 questions from the whole term.')}</small></p>
    </>
  )
}

/** A child who has won the grand challenge, with the certificate to keep or print. */
export function Champion({ name, won }: { name: string; won: Progress }) {
  const [open, setOpen] = useState(false)
  return (
    <section className="card crowned">
      <i aria-hidden="true">👑</i>
      <div><h2>{L('ගණිත ලෝකයේ ශූරයා', 'Champion of the World of Maths')}</h2><p>{L(`${WORLDS[0].name} ඉවර කරලා මහා අභියෝගය දිනුවා.`, 'Finished the first term and won the grand challenge.')}</p>
        <button className="quiet" onClick={() => setOpen(true)}>{L('සහතිකය බලන්න', 'See the certificate')}</button></div>
      {open && <Certificate name={name} won={won.updatedAt} character={null} onClose={() => setOpen(false)} />}
    </section>
  )
}
