import { useState } from 'react'
import type { Progress } from '../backend/types'
import { Face, FACES, Stars } from '../screens/ui'
import { ChildCountries, type OpeningsProps } from './Countries'
import { levelCount, type About } from './summary'
import { Avatar, Bar, Icon, lastPlayed } from './parts'

const FEW = 5

export default function Child({ child, progress, busy, onBack, onPin, onRemove, ...opening }: OpeningsProps & { child: About; progress: Progress[]; onBack(): void; onPin(): void; onRemove(): void }) {
  const [removing, setRemoving] = useState(false)
  const { student, medals, hard } = child
  return (
    <>
      <button className="goback" onClick={onBack}><Icon name="back" />ආපහු</button>
      <header className="who">
        <Avatar {...student} />
        <div><h1>{student.name}</h1><p>අංක {student.number}. {lastPlayed(child.away)}</p></div>
      </header>
      <div className="figures">
        <p className="card"><b>★ {child.stars}</b>තරු {levelCount() * 3}න්</p>
        <p className="card"><b>{child.done}</b>ඉවර කළ මට්ටම් {levelCount()}න්</p>
        <p className="card medals" aria-label={`රන් ${medals[0]}, රිදී ${medals[1]}, ලෝකඩ ${medals[2]}`}>
          {['🥇', '🥈', '🥉'].map((m, i) => <span key={m} aria-hidden="true"><i>{m}</i><b>{medals[i]}</b></span>)}
        </p>
      </div>
      <section className="card">
        <h2>අමාරු තැන්</h2>
        {hard.length === 0 && <p>{child.done ? 'දැනට අමාරු තැන් නැහැ.' : 'තාම සෙල්ලම් කරලා නැහැ.'}</p>}
        <ul className="spots">
          {hard.slice(0, FEW).map(({ title, lesson, level, row }) => (
            <li key={`${row.practical}/${row.part}`}>
              <span><strong>{title} · {level}</strong><small>{lesson}</small></span>
              <span className="how">
                <Stars count={row.stars} />
                {row.mistakes !== undefined && <small>වැරදි {row.mistakes}</small>}
              </span>
              {row.feeling > 0 && <span role="img" aria-label={FACES[row.feeling - 1]} title={FACES[row.feeling - 1]}><Face level={row.feeling} /></span>}
            </li>
          ))}
        </ul>
        {hard.length > FEW && <p className="note">තව මට්ටම් {hard.length - FEW}ක් අමාරු වුණා.</p>}
      </section>
      <ChildCountries {...opening} studentId={student.id} name={student.name} progress={progress} busy={busy} />
      <section className="card">
        <h2>පාඩම්</h2>
        <ul className="progresslist">
          {child.lessons.map((l) => (
            <li key={l.id}><strong>{l.title}</strong><small>{l.done === l.of ? 'ඉවරයි' : `${l.done}/${l.of}`} <b>★ {l.stars}</b></small><Bar value={Math.round((l.done / l.of) * 100)} label={l.title} /></li>
          ))}
        </ul>
      </section>
      <section className="card manage">
        <h2>ගිණුම</h2>
        {removing ? (
          <>
            <p>{student.name} අයින් කළාම තරු සහ ලකුණු ඔක්කොම මැකෙනවා. ආයේ ගන්න බැහැ.</p>
            <button className="danger" disabled={busy} onClick={onRemove}>ඔව්, මකන්න</button>
            <button className="quiet" onClick={() => setRemoving(false)}>එපා</button>
          </>
        ) : (
          <>
            <button className="quiet" disabled={busy} onClick={onPin}>PIN එක අමතකද? අලුත් එකක් දෙන්න</button>
            <button className="remove" onClick={() => setRemoving(true)}>පන්තියෙන් අයින් කරන්න</button>
          </>
        )}
      </section>
    </>
  )
}
