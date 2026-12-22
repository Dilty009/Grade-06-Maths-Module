import { rehearse } from '../backend/local'
import type { Progress, StudentUser } from '../backend/types'
import type { Standing } from '../countries'
import { saveJourney } from '../journey'
import { writeJson } from '../lib/storage'
import { ACTIVITIES } from '../practicals/catalog'
import { useApp } from '../store'
import { ATLAS, useWorld } from '../three/world'

/** Trial mode only: jumps ahead on the map, so that a person who checks the app need not play every level. */
export default function Rehearsal({ user, standing, hidden }: { user: StudentUser; standing: Standing[]; hidden: boolean }) {
  const progress = useApp((s) => s.progress)
  const now = standing.find((s) => s.open && !s.won)
  const become = (rows: Progress[]) => {
    rehearse(user.id, rows)
    writeJson(`g6.progress.${user.id}`, rows)
    writeJson(`g6.outbox.${user.id}`, [])
    useApp.setState({ progress: rows, waiting: 0 })
  }
  const row = (practical: string, part: string): Progress => ({ practical, part, stars: 2, feeling: 0, updatedAt: new Date().toISOString() })
  const finish = () => {
    const have = new Set(progress.map((p) => `${p.practical}/${p.part}`))
    const missing = ACTIVITIES.filter((a) => now!.country.lessons.includes(a.lesson)).flatMap((a) => a.parts.map((p) => row(a.id, p.id))).filter((p) => !have.has(`${p.practical}/${p.part}`))
    become([...progress, ...missing])
  }
  return (
    <div className="rehearsal" style={{ visibility: hidden ? 'hidden' : undefined }}>
      <b>Test:</b>
      {now && !now.ready && <button onClick={finish}>රටේ මට්ටම් ඉවර කරන්න</button>}
      {now?.ready && <button onClick={() => become([...progress, row(now.country.final, '1')])}>අභියෝගය දිනන්න</button>}
      <button onClick={() => { saveJourney(user.id, { opened: [1], stamps: [] }); become([]); useWorld.setState(ATLAS) }}>මුල ඉඳන්</button>
    </div>
  )
}
