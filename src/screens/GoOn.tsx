import type { Standing } from '../countries'
import { GRAND_LABEL } from '../grand'
import { L } from '../lang'
import { LESSONS } from '../practicals/catalog'
import type { Stop } from '../way'

const wordsFor = (stop: Stop, standing: Standing[]): [string, string?] => {
  if (stop.kind === 'grand') return [L(`${GRAND_LABEL}ට යමු`, `To the ${GRAND_LABEL.toLowerCase()}`)]
  if (stop.kind === 'final') return [L('අවසන් අභියෝගයට යමු', 'To the final challenge')]
  if (stop.kind === 'country') return [stop.begun ? L('අනෙක් රටට යමු', 'To the other country') : L('මීළඟ රටට යමු', 'To the next country'), standing[stop.country].country.name]
  const first = standing[stop.country].isles[0].id === stop.id
  return [stop.begun ? L('දිගට ම කරමු', 'Carry on') : first ? L('මෙතැනින් ආරම්භ කරමු', 'Start here') : L('මීළඟ දූපතට යමු', 'To the next island'), LESSONS.find((l) => l.id === stop.id)!.title]
}

const Arrow = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6.500L19.500 12 13 18.500" /></svg>

/** The one large button that says what comes next and leads there. */
export default function GoOn({ stop, standing, onClick }: { stop: Stop; standing: Standing[]; onClick(): void }) {
  const [words, place] = wordsFor(stop, standing)
  return <button className="main goon" onClick={onClick}><span><strong>{words}</strong>{place && <small>{place}</small>}</span><Arrow /></button>
}
/** Out of the fitting room: to the activities where the child left them, or, before the first one, to the planets. */
export const ToTasks = ({ stop, fresh, onClick }: { stop: Stop | null; fresh: boolean; onClick(): void }) => {
  const isle = stop?.kind === 'isle' && !fresh ? LESSONS.find((l) => l.id === stop.id)!.title : stop?.kind === 'final' ? L('අවසන් අභියෝගය', 'Final challenge') : null
  return <button className="main goon" onClick={onClick}><span><strong>{fresh ? L('ගවේෂණය ආරම්භ කරමු', 'Start exploring') : isle ? L('ක්‍රියාකාරකම් වෙත යමු', 'To the activities') : L('Map එක වෙත යමු', 'To the map')}</strong>{isle && <small>{isle}</small>}</span><Arrow /></button>
}
/** The same button on the way to a treasure. */
export const ToTreasure = ({ onClick }: { onClick(): void }) => (
  <button className="main goon prize" onClick={onClick}><i aria-hidden="true">🎁</i><span><strong>{L('නිධානය වෙත යමු', 'Go to the treasure')}</strong></span><Arrow /></button>
)
