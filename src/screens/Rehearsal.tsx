import { L } from '../lang'
import { rehearse } from '../backend/local'
import type { Progress, StudentUser } from '../backend/types'
import type { Standing } from '../countries'
import { saveJourney } from '../journey'
import { writeJson } from '../lib/storage'
import { ACTIVITIES } from '../practicals/catalog'
import { useApp } from '../store'
import { ATLAS, useWorld } from '../three/world'

/** Trial mode only: jumps ahead on the map, so that a person who checks the app need not play every level. */
export default function Rehearsal({ user, standing, country, hidden }: { user: StudentUser; standing: Standing[]; /** The one on the screen. */ country: number | null; hidden: boolean }) {
  const progress = useApp((s) => s.progress)
  const now = [country === null ? standing.find((s) => s.open && !s.won) : standing[country]].find((s) => s && !s.won)
  const isle = country === null ? undefined : now?.isles.slice(0, -1).find((i) => i.open && i.done < i.of)
  const become = (rows: Progress[]) => {
    rehearse(user.id, rows)
    writeJson(`g6.progress.${user.id}`, rows)
    writeJson(`g6.outbox.${user.id}`, [])
    useApp.setState({ progress: rows, waiting: 0 })
  }
  const row = (practical: string, part: string): Progress => ({ practical, part, stars: 2, feeling: 0, updatedAt: new Date().toISOString() })
  const finish = (lessons: string[]) => {
    const have = new Set(progress.map((p) => `${p.practical}/${p.part}`))
    const missing = ACTIVITIES.filter((a) => lessons.includes(a.lesson)).flatMap((a) => a.parts.map((p) => row(a.id, p.id))).filter((p) => !have.has(`${p.practical}/${p.part}`))
    become([...progress, ...missing])
  }
  return (
    <div className="rehearsal" style={{ visibility: hidden ? 'hidden' : undefined }}>
      <b>Test:</b>
      {isle && <button onClick={() => finish([isle.id])}>{L('දූපත ඉවර කරන්න', 'Finish the island')}</button>}
      {now && !now.ready && <button onClick={() => finish(now.country.lessons)}>{L('රටේ levels ඉවර කරන්න', 'Finish the levels of the country')}</button>}
      {now?.ready && <button onClick={() => become([...progress, row(now.country.final, '1')])}>{L('අභියෝගය දිනන්න', 'Win the challenge')}</button>}
      <button onClick={() => { saveJourney(user.id, { opened: [1], stamps: [], isles: [], chests: [] }); become([]); useWorld.setState(ATLAS) }}>{L('මුල ඉඳන්', 'From the start')}</button>
    </div>
  )
}
