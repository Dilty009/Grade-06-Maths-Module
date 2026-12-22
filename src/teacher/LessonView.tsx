import { count, L } from '../lang'
import { ACTIVITIES, LESSONS } from '../practicals/catalog'
import type { About } from './summary'
import { Icon } from './parts'

/** One lesson: every activity, with each child's stars for each level. */
export default function LessonView({ lesson, children, onBack, onChild }: { lesson: string; children: About[]; onBack(): void; onChild(id: string): void }) {
  const { title } = LESSONS.find((l) => l.id === lesson)!
  return (
    <>
      <button className="goback" onClick={onBack}>{L(<><Icon name="back" />පාඩම්</>, <><Icon name="back" />Lessons</>)}</button>
      <h1>{title}</h1>
      <p className="key">{L(<><i className="s3">3</i><i className="s2">2</i><i className="s1">1</i> තරු ගණන <i className="s0">·</i> තාම කළේ නැහැ</>, <><i className="s3">3</i><i className="s2">2</i><i className="s1">1</i> number of stars <i className="s0">·</i> not done yet</>)}</p>
      {ACTIVITIES.filter((a) => a.lesson === lesson).map((activity) => {
        const rows = children.map((c) => ({ ...c, stars: activity.parts.map((part) => c.rows.find((p) => p.practical === activity.id && p.part === part.id)) }))
        const finished = rows.filter((r) => r.stars.every(Boolean)).length
        const mistakes = rows.flatMap((r) => r.stars).reduce((sum, p) => sum + (p?.mistakes ?? 0), 0)
        return (
          <details key={activity.id} className="card activitycard">
            <summary><span><strong>{activity.title}</strong><small>{L(<>{children.length} දෙනාගෙන් {finished} දෙනෙක් ඉවරයි{mistakes > 0 && `, වැරදි ${mistakes}`}</>, <>{finished} of {count(children.length, 'students')} finished{mistakes > 0 && `, ${count(mistakes, 'mistakes')}`}</>)}</small></span><Icon name="next" /></summary>
            <ul className="marks">
              {rows.map((r) => (
                <li key={r.student.id}>
                  <button onClick={() => onChild(r.student.id)}>
                    <span>{r.student.number}. {r.student.name}</span>
                    <span className="cells">
                      {r.stars.map((p, i) => <i key={activity.parts[i].id} className={`s${p?.stars ?? 0}`} role="img" aria-label={L(`${activity.parts[i].label}: ${p ? `තරු ${p.stars}` : 'කළේ නැහැ'}`, `${activity.parts[i].label}: ${p ? count(p.stars, 'stars') : 'not done'}`)}>{p?.stars ?? '·'}</i>)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )
      })}
    </>
  )
}
