import { L } from '../lang'
import { WORLDS } from '../worlds'
import { useState } from 'react'
import type { ClassRoom } from '../backend/types'
import { COUNTRIES } from '../countries'
import { countriesOf, CountryHead, type OpeningsProps } from './Countries'
import { ClassJourney, GrandHead, TermHead } from './Journey'
import { TurtleHead } from './Turtle'
import { classOverview, needingHelp, type About, type Results } from './summary'
import { Avatar, Bar, Icon, reason, Ring } from './parts'

const FEW = 4

/** The first page: how the class is doing, where everyone is, and who needs help. With `only` it is the page of the lessons. */
export default function Overview({ only, room, children, results, onLesson, onChild, onAdd, ...opening }: OpeningsProps & {
  only?: 'lessons'; room: ClassRoom; children: About[]; results: Results; onLesson(id: string): void; onChild(id: string): void; onAdd(): void
}) {
  const [all, setAll] = useState(false)
  const view = classOverview(children)
  const help = needingHelp(children)
  const lessons = (
    <section aria-label={L("පාඩම්", 'Lessons')}>
      <h2>{L(<>පාඩම් {view.lessons.length}</>, <>Lessons {view.lessons.length}</>)}</h2>
      <TermHead index={0} />
      {COUNTRIES.map((country, index) => <div key={country.id}>
      <CountryHead {...opening} index={index} children={children.length} reached={children.filter((c) => countriesOf(c.student.id, results[c.student.id] ?? [], opening.openings)[index].open).length} />
      <div className="lessoncards">
        {view.lessons.map((l, i) => country.lessons.includes(l.id) && (
          <button key={l.id} className="card" onClick={() => onLesson(l.id)}>
            <Ring value={l.average} />
            <span><strong>{i + 1}. {l.title}</strong><small>{l.started ? L(`ඉවර කළා ${l.finished}, පටන් ගත්තා ${l.started}`, `Finished ${l.finished}, started ${l.started}`) : L('තාම කවුරුත් පටන් ගත්තේ නැහැ', 'Nobody has started yet')}</small></span>
            <Icon name="next" />
          </button>
        ))}
      </div>
      </div>)}
      <GrandHead openings={opening.openings} children={children} results={results} />
      <TurtleHead {...opening} children={children} results={results} />
      {WORLDS.map((w, i) => i > 0 && <TermHead key={w.name} index={i} />)}
    </section>
  )
  if (only) return lessons
  return (
    <>
      <p className="code">Class code <b>{room.code}</b></p>
      {!children.length ? (
        <section className="card empty">
          <h2>{L('පන්තියේ තාම ළමයි නැහැ', 'There are no students in the class yet')}</h2>
          <p>{L('නම් ටික දැම්මාම හැම ළමයෙකුට ම PIN එකක් හැදෙනවා.', 'When you enter the names, a PIN is made for every student.')}</p>
          <button className="main" onClick={onAdd}>{L('ළමයින් add කරන්න', 'Add students')}</button>
        </section>
      ) : (
        <div className="figures">
          <p className="card">{L(<><b>{children.length}</b>ළමයි</>, <><b>{children.length}</b>{children.length === 1 ? 'student' : 'students'}</>)}</p>
          <p className="card">{L(<><b>{view.today}</b>අද ආවා</>, <><b>{view.today}</b>here today</>)}</p>
          <p className="card">{L(<><b>{view.average}%</b>පන්තියේ average progress එක<Bar value={view.average} label="Average progress" /></>, <><b>{view.average}%</b>average progress of the class<Bar value={view.average} label="Average progress" /></>)}</p>
        </div>
      )}
      {children.length > 0 && <ClassJourney openings={opening.openings} children={children} results={results} onChild={onChild} />}
      {children.length > 0 && (
        <section className="card help" aria-label={L("උදව් ඕන ළමයි", 'Students who need help')}>
          <h2>{L(<>උදව් ඕන ළමයි {help.length > 0 && <i>{help.length}</i>}</>, <>Students who need help {help.length > 0 && <i>{help.length}</i>}</>)}</h2>
          {help.length === 0 && <p>{L('හැමෝම හොඳට යනවා.', 'Everyone is doing well.')}</p>}
          <ul className="people">
            {(all ? help : help.slice(0, FEW)).map(({ child, trouble }) => (
              <li key={child.student.id}>
                <button onClick={() => onChild(child.student.id)}>
                  <Avatar {...child.student} />
                  <span><strong>{child.student.name}</strong><small className={trouble.kind}>{reason(trouble)}</small></span>
                  <Icon name="next" />
                </button>
              </li>
            ))}
          </ul>
          {help.length > FEW && <button className="quiet" onClick={() => setAll(!all)}>{all ? L('අඩුවෙන් පෙන්නන්න', 'Show fewer') : L(`${help.length} දෙනා ම පෙන්නන්න`, `Show all ${help.length}`)}</button>}
          {help.length > 0 && <p className="note">{L('අන්තිම levels 5න් 3ක් අමාරු වුණු අය, දවස් 7ක් හරි ඊට වැඩියෙන් හරි නොආපු අය, සහ තාම පටන් නොගත්ත අය.', 'Those who found 3 of their last 5 levels hard, those who have not come for 7 days or more, and those who have not started yet.')}</p>}
        </section>
      )}
    </>
  )
}
