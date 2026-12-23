import { L } from '../lang'
import type { StudentUser } from '../backend/types'
import type { Standing } from '../countries'
import { GRAND, grandOf } from '../grand'
import { saveJourney } from '../journey'
import { useApp } from '../store'
import { ATLAS, useWorld } from '../three/world'
import { isGolden, shellOf } from '../turtle/shell'
import { almostFinish, become, finishLessons, gildTurtle, nearlyDone, played } from './rehearse'

/** Trial mode only: jumps ahead on the map, so that a person who checks the app need not play every level. */
export default function Rehearsal({ user, standing, country, hidden, onShow }: { user: StudentUser; standing: Standing[]; /** The one on the screen. */ country: number | null; hidden: boolean; /** Shows the crowning. */ onShow(): void }) {
  const progress = useApp((s) => s.progress)
  const now = [country === null ? standing.find((s) => s.open && !s.won) : standing[country]].find((s) => s && !s.won)
  const isle = country === null ? undefined : now?.isles.slice(0, -1).find((i) => i.open && i.done < i.of)
  const grand = grandOf(standing, progress)
  return (
    <div className="rehearsal" style={{ visibility: hidden ? 'hidden' : undefined }}>
      <b>Test:</b>
      {country === null && !shellOf(progress).open && <button onClick={() => finishLessons(user.id, ['place-value'])}>{L('කැස්බෑවා ගෙන්නන්න', 'Call the turtle')}</button>}
      {isle && <button onClick={() => finishLessons(user.id, [isle.id])}>{L('දූපත ඉවර කරන්න', 'Finish the island')}</button>}
      {isle && isle.of - isle.done > 1 && <button onClick={() => almostFinish(user.id, isle.id)}>{L('එක level එකක් ඉතුරු කරන්න', 'Leave one level')}</button>}
      {now && !now.ready && <button onClick={() => finishLessons(user.id, now.country.lessons)}>{L('රටේ levels ඉවර කරන්න', 'Finish the levels of the country')}</button>}
      {now?.ready && <button onClick={() => become(user.id, [...progress, played(now.country.final, '1')])}>{L('අභියෝගය දිනන්න', 'Win the challenge')}</button>}
      {!grand.bright && <button onClick={() => { nearlyDone(user.id); useWorld.setState({ ...ATLAS, planet: 0 }) }}>{L('අවසානයට යන්න', 'Jump to the ending')}</button>}
      {country === null && shellOf(progress).open && !isGolden(progress) && <button onClick={() => gildTurtle(user.id)}>{L('රන් කැස්බෑවා ගන්න', 'Get the golden turtle')}</button>}
      {country === null && grand.open && !grand.won && <button onClick={() => become(user.id, [...progress, played(GRAND, '1')])}>{L('මහා අභියෝගය දිනන්න', 'Win the grand challenge')}</button>}
      {country === null && grand.won && <button onClick={onShow}>{L('උත්සවය ආයේ', 'Celebrate again')}</button>}
      <button onClick={() => { saveJourney(user.id, { opened: [1], stamps: [], isles: [], chests: [], turtle: false, cells: [], golden: false, lights: false, palace: false, crowned: false, flown: [] }); become(user.id, []); useWorld.setState(ATLAS) }}>{L('මුල ඉඳන්', 'From the start')}</button>
    </div>
  )
}
