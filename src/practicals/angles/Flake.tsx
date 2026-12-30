import { an, L } from '../../lang'
import { lazy, useMemo, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import TapHere from '../../three/TapHere'
import { learnt } from '../guide'
import Practical from '../Practical'
import { along, KIND_LIST, KINDS, kindOf, turnOf, type Spot } from './angle'
import type { Line, Mark } from './Board'
import type { FLAKES, Layer } from './figures'
import { Ask, Message, Next, useRound, type LevelProps } from '../round'
import { KIND_HINT } from './Things'

const FlakeScene = lazy(() => import('./FlakeScene'))
const NAMES = KIND_LIST.map((k) => KINDS[k].name)
const CENTRE: Spot = [0, 1]
const ARM = 3.25
const STICKS = L('දිලිසෙන ස්ථානය ඔබා, එතැන ඉරටු කැබලි තබන්න', 'Tap the shining place to put the pieces of ekel there')

const put = (deg: number, u: number, v: number) => along(along(CENTRE, deg, u * ARM), deg + 90, v * ARM)
/** The sticks of one layer on one arm. */
const sticksOf = ({ lines, mirror }: Layer, deg: number, wait: number): Line[] => lines.flatMap(([u, v, u2, v2]) => (mirror ? [1, -1] : [1]).map((s): Line => ({
  a: put(deg, u, v * s), b: put(deg, u2, v2 * s), colour: '#fff6dc', thick: 0.06, wait,
})))

/** A snowflake is built from sticks, and every layer makes a new angle. */
export default function Flake({ flake, practical, onExit, onNext }: { flake: (typeof FLAKES)[number] } & LevelProps) {
  const { arms, layers } = flake
  const round = useRound(practical, flake.id, ' ')
  const [at, setAt] = useState(0)
  const [laid, setLaid] = useState(false)
  const [right, setRight] = useState(false)
  const layer = layers[at]
  const first = 90 + (layer.offset ?? 0)
  const last = at + 1 === layers.length
  const count = laid ? at + 1 : at
  const built = useMemo(() => layers.slice(0, count).flatMap((l) => Array.from({ length: arms }, (_, k) => sticksOf(l, 90 + (l.offset ?? 0) + (k * 360) / arms, k * 0.12)).flat()), [layers, arms, count])
  const lines = useMemo(() => (laid ? built : [...built, ...sticksOf(layer, first, 0).map((l) => ({ ...l, ghost: true, thick: 0.11 }))]), [built, laid, layer, first])
  const marks = useMemo((): Mark[] => (laid ? [{ at: put(first, ...layer.at), from: turnOf(first + layer.angle.from), sweep: layer.angle.sweep, colour: right ? '#5fe08a' : '#ffc93c', r: 0.62 }] : []), [laid, first, layer, right])
  const lay = () => {
    if (laid) return
    play('whoosh')
    learnt('flake')
    setLaid(true)
    round.say(L('කහ පාට කෝණය බලන්න', 'Look at the yellow angle'))
  }
  const [u, v, u2, v2] = layer.lines[0]
  const [x, z] = put(first, (u + u2) / 2, (v + v2) / 2)
  const kind = KINDS[kindOf(layer.angle.sweep)].name
  return (
    <Practical label={L("හිම පියලි", 'Snowflakes')} page="88-89" onExit={onExit} guide={laid ? null : { id: at, kind: 'flake' }} scene={<FlakeScene key={flake.id} lines={lines} marks={marks} closed={round.done} onTouch={laid ? undefined : (phase) => { if (phase === 'down') lay() }}>{!laid && <TapHere key={at} at={[x, 0.3, z]} />}</FlakeScene>}>
      {round.done ? (
        <Result title={L("හිම පියල්ල සාදා ඇත!", 'You made the snowflake!')} practical={practical} part={flake.id} stars={round.stars} nextLabel={L("මීළඟ හිම පියල්ල", 'Next snowflake')} onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm" key={at}>
          <p className="step">{L(<>පියවර {at + 1}/{layers.length}</>, <>Step {at + 1}/{layers.length}</>)}</p>
          <h2>{laid ? layer.ask : L('ඉරටුවලින් හිම පියල්ලක් සාදමු', 'Let us make a snowflake with ekels')}</h2>
          <Message round={round} todo={laid ? undefined : STICKS} />
          {!laid ? <button className="main" onClick={lay}>{L('ඉරටු තබන්න', 'Put the ekels')}</button>
            : right ? <Next last={last} onClick={() => { if (last) return round.finish(); setAt(at + 1); setLaid(false); setRight(false); round.say(' ') }} />
              : <Ask options={NAMES} right={kind} hint={KIND_HINT} praise={L(`නිවැරදියි! එය ${kind}කි`, `Correct! It is ${an(kind)}`)} round={round} onRight={() => setRight(true)} />}
        </div>
      )}
    </Practical>
  )
}
