import { count, L } from '../lang'
import { useState } from 'react'
import type { Progress } from '../backend/types'
import { Face, FACES, Stars } from '../screens/ui'
import { ChildCountries, countriesOf, type OpeningsProps } from './Countries'
import { grandOf } from '../grand'
import { Champion } from './Journey'
import { ChildTurtle } from './Turtle'
import { levelCount, type About } from './summary'
import { Avatar, Bar, Icon, lastPlayed } from './parts'

const FEW = 5

export default function Child({ child, progress, busy, onBack, onPin, onRemove, ...opening }: OpeningsProps & { child: About; progress: Progress[]; onBack(): void; onPin(): void; onRemove(): void }) {
  const [removing, setRemoving] = useState(false)
  const { student, medals, hard } = child
  const { won } = grandOf(countriesOf(student.id, progress, opening.openings), progress)
  return (
    <>
      <button className="goback" onClick={onBack}><Icon name="back" />Back</button>
      <header className="who">
        <Avatar {...student} />
        <div><h1>{student.name}</h1><p>Number {student.number}. {lastPlayed(child.away)}</p></div>
      </header>
      {won && <Champion name={student.name} won={won} />}
      <div className="figures">
        <p className="card">{L(<><b>★ {child.stars}</b>තරු {levelCount() * 3}න්</>, <><b>★ {child.stars}</b>of {levelCount() * 3} stars</>)}</p>
        <p className="card">{L(<><b>{child.done}</b>ඉවර කළ levels {levelCount()}න්</>, <><b>{child.done}</b>of {levelCount()} levels finished</>)}</p>
        <p className="card medals" aria-label={L(`රන් ${medals[0]}, රිදී ${medals[1]}, ලෝකඩ ${medals[2]}`, `Gold ${medals[0]}, silver ${medals[1]}, bronze ${medals[2]}`)}>
          {['🥇', '🥈', '🥉'].map((m, i) => <span key={m} aria-hidden="true"><i>{m}</i><b>{medals[i]}</b></span>)}
        </p>
      </div>
      <section className="card">
        <h2>{L('අමාරු තැන්', 'Hard levels')}</h2>
        {hard.length === 0 && <p>{child.done ? L('දැනට අමාරු තැන් නැහැ.', 'No hard levels at the moment.') : L('තාම සෙල්ලම් කරලා නැහැ.', 'Has not played yet.')}</p>}
        <ul className="spots">
          {hard.slice(0, FEW).map(({ title, lesson, level, row }) => (
            <li key={`${row.practical}/${row.part}`}>
              <span><strong>{title} · {level}</strong><small>{lesson}</small></span>
              <span className="how">
                <Stars count={row.stars} />
                {row.mistakes !== undefined && <small>{L(<>වැරදි {row.mistakes}</>, <>{count(row.mistakes, 'mistakes')}</>)}</small>}
              </span>
              {row.feeling > 0 && <span role="img" aria-label={FACES[row.feeling - 1]} title={FACES[row.feeling - 1]}><Face level={row.feeling} /></span>}
            </li>
          ))}
        </ul>
        {hard.length > FEW && <p className="note">{L(<>තව levels {hard.length - FEW}ක් අමාරු වුණා.</>, <>{count(hard.length - FEW, 'more levels')} {hard.length - FEW === 1 ? 'was' : 'were'} hard.</>)}</p>}
      </section>
      <ChildCountries {...opening} studentId={student.id} name={student.name} progress={progress} busy={busy} />
      <ChildTurtle {...opening} child={child} progress={progress} busy={busy} />
      <section className="card">
        <h2>{L('පාඩම්', 'Lessons')}</h2>
        <ul className="progresslist">
          {child.lessons.map((l) => (
            <li key={l.id}><strong>{l.title}</strong><small>{l.done === l.of ? L('ඉවරයි', 'Finished') : `${l.done}/${l.of}`} <b>★ {l.stars}</b></small><Bar value={Math.round((l.done / l.of) * 100)} label={l.title} /></li>
          ))}
        </ul>
      </section>
      <section className="card manage">
        <h2>Account</h2>
        {removing ? (
          <>
            <p>{L(<>{student.name} remove කළාම තරු සහ ලකුණු ඔක්කොම delete වෙනවා. ආයේ ගන්න බැහැ.</>, <>If you remove {student.name}, all their stars and results are deleted. You cannot get them back.</>)}</p>
            <button className="danger" disabled={busy} onClick={onRemove}>{L('ඔව්, delete කරන්න', 'Yes, delete')}</button>
            <button className="quiet" onClick={() => setRemoving(false)}>Cancel</button>
          </>
        ) : (
          <>
            <button className="quiet" disabled={busy} onClick={onPin}>{L('PIN එක අමතකද? අලුත් එකක් දෙන්න', 'Forgot the PIN? Give a new one')}</button>
            <button className="remove" onClick={() => setRemoving(true)}>{L('පන්තියෙන් remove කරන්න', 'Remove from the class')}</button>
          </>
        )}
      </section>
    </>
  )
}
