import { useState } from 'react'
import type { Progress } from '../backend/types'
import { L } from '../lang'
import { LAYOUT, PUZZLES, shellOf, TITLE, TURTLE } from '../turtle/shell'
import type { OpeningsProps } from './Countries'
import { turtleOverview, type About, type Results } from './summary'

const mine = (openings: OpeningsProps['openings'], studentId: string) => openings.filter((o) => !o.studentId || o.studentId === studentId).map((o) => o.country)

/** The shell of one child: which cells are lit. It is extra, so nothing here says that something is missing. */
export function ChildTurtle({ child, progress, openings, busy, onOpening }: OpeningsProps & { child: About; progress: Progress[] }) {
  const { id: studentId, name } = child.student
  const shell = shellOf(progress, mine(openings, studentId))
  const forClass = openings.some((o) => !o.studentId && o.country === TURTLE), forChild = openings.some((o) => o.studentId === studentId && o.country === TURTLE)
  const tried = shell.cells.filter((c) => c.done.length)
  return (
    <section className="card turtlecard">
      <div className="shellgrid" aria-hidden="true">{LAYOUT.map((n) => { const c = shell.cells[n - 1]; return <i key={n} className={c.lit ? 'on' : c.done.length ? 'half' : ''}>{n}</i> })}</div>
      <div>
        <h2>{TITLE}</h2>
        <p>{!shell.open ? L('වැඩිදුර ඉගෙනුම්. පළමු දූපත ඉවර කළාම open වෙනවා.', 'Further learning. It opens after the first island.') : tried.length ? tried.map((c) => `${c.puzzle.title} ${c.lit ? '✓' : `${c.done.length}/${c.puzzle.light}`}`).join(', ') : L('Open. තාම සෙල්ලම් කරලා නැහැ. මේක අනිවාර්ය නැහැ.', 'Open. Not played yet. It is optional.')}</p>
        {forClass && <small>{L('පන්තියට ම ඔයා unlock කළා', 'You opened it for the class')}</small>}
        {forChild ? <button className="quiet" disabled={busy} onClick={() => onOpening({ studentId, country: TURTLE }, false)}>{L('ආයේ lock කරන්න', 'Lock again')}</button>
          : !shell.open && <button className="quiet" disabled={busy} onClick={() => onOpening({ studentId, country: TURTLE }, true)} aria-label={L(`${TITLE}, ${name}ට unlock කරන්න`, `Open ${TITLE} for ${name}`)}>{L('Unlock', 'Open')}</button>}
      </div>
    </section>
  )
}

/** Below the lessons: how many children visit the turtle, and what they like best. */
export function TurtleHead({ children, results, openings, busy, onOpening }: OpeningsProps & { children: About[]; results: Results }) {
  const [asking, setAsking] = useState(false)
  const { visitors, liked } = turtleOverview(children)
  const open = openings.some((o) => !o.studentId && o.country === TURTLE)
  const reached = children.filter((c) => shellOf(results[c.student.id] ?? [], mine(openings, c.student.id)).open).length
  const set = (to: boolean) => {
    setAsking(false)
    onOpening({ studentId: null, country: TURTLE }, to)
  }
  return (
    <>
      <header className="landhead">
        <div><h3>🐢 {TITLE}</h3><small>{open ? L('පන්තියට ම open', 'Open for the whole class') : L(`ළමයි ${children.length}න් ${reached}කට open`, `Open for ${reached} of ${children.length}`)}</small></div>
        {children.length > 0 && !asking && (open
          ? <button className="quiet" disabled={busy} onClick={() => set(false)}>{L('ආයේ lock කරන්න', 'Lock again')}</button>
          : reached < children.length && <button className="quiet" disabled={busy} onClick={() => setAsking(true)}>{L('පන්තියට ම unlock කරන්න', 'Open for the class')}</button>)}
        {asking && (
          <div className="asking">
            <p>{L('පළමු දූපත ඉවර නොකළ ළමයින්ටත් කැස්බෑවාගේ puzzles සෙල්ලම් කරන්න පුළුවන් වෙනවා.', 'Students who have not finished the first island can also play the puzzles of the turtle.')}</p>
            <button className="main" disabled={busy} onClick={() => set(true)}>{L('ඔව්, unlock කරන්න', 'Yes, open it')}</button><button className="quiet" onClick={() => setAsking(false)}>Cancel</button>
          </div>
        )}
      </header>
      <p className="card">{visitors ? L(`ළමයි ${visitors}ක් සෙල්ලම් කළා.${liked ? ` වැඩියෙන් ම කැමති: ${liked.puzzle.title}.` : ''}`, `${visitors} ${visitors === 1 ? 'student has' : 'students have'} played.${liked ? ` Most liked: ${liked.puzzle.title}.` : ''}`) : L('තාම කවුරුත් සෙල්ලම් කරලා නැහැ.', 'Nobody has played yet.')} <small>{L(`වැඩිදුර ඉගෙනුම්, puzzles ${PUZZLES.filter((p) => p.parts.length).length}යි. අනිවාර්ය නැහැ, average එකට ගණන් ගන්නේ නැහැ.`, `Further learning, ${PUZZLES.filter((p) => p.parts.length).length} puzzles. Optional, and not counted in the average.`)}</small></p>
    </>
  )
}
