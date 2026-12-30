import { an, L } from '../../lang'
import { lazy, useMemo, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import Practical from '../Practical'
import { distance, inner, KINDS, kindOf, outer, type Kind } from './angle'
import type { Line, Mark } from './Board'
import { DOTS } from './figures'
import { Message, Next, useRound, type LevelProps } from '../round'

const Board = lazy(() => import('./Board'))
const WANTED = 3
const START = L('තිත් 3ක් පිළිවෙළට ඔබන්න: එක් බාහුවක කෙළවර, ශීර්ෂය, අනෙක් බාහුවේ කෙළවර', 'Tap 3 dots in order: the end of one arm, the vertex, the end of the other arm')
const sameDots = (a: number[], b: number[]) => a[1] === b[1] && a.includes(b[0]) && a.includes(b[2])

/** Nine dots are joined to draw three different angles of one kind. */
export default function Dots({ game, practical, onExit, onNext }: { game: { id: string; kind: Kind } } & LevelProps) {
  const { kind } = game
  const { name, colour } = KINDS[kind]
  const many = name.replace(L('කෝණය', 'angle'), L('කෝණ', 'angles'))
  const round = useRound(practical, game.id, START)
  const [path, setPath] = useState<number[]>([])
  const [found, setFound] = useState<number[][]>([])
  const full = found.length === WANTED

  const tap = (i: number) => {
    if (full || path.length > 2) {
      if (full) return
      play('tap')
      round.say(START)
      return setPath([i])
    }
    if (path.at(-1) === i) return setPath(path.slice(0, -1))
    if (path.includes(i)) return
    play('tap')
    const next = [...path, i]
    setPath(next)
    if (next.length < 3) return round.say(next.length === 1 ? L('දැන් ශීර්ෂය ඔබන්න', 'Now tap the vertex') : L('දැන් අනෙක් බාහුවේ කෙළවර ඔබන්න', 'Now tap the end of the other arm'))
    const small = inner(DOTS[next[1]], DOTS[next[0]], DOTS[next[2]])
    const made = kindOf(kind === 'reflex' ? outer(small).sweep : small.sweep)
    if (made !== kind) {
      setPath([])
      return round.slip(L(`එය ${KINDS[made].name}කි. ඇඳිය යුත්තේ ${name}කි`, `That is ${an(KINDS[made].name)}. We need ${an(name)}`))
    }
    if (found.some((f) => sameDots(f, next))) {
      setPath([])
      return round.say(L('එම කෝණය ඔබ කලින් ඇඳ ඇත. වෙනත් කෝණයක් සොයන්න', 'You already drew that one. Find a different one'))
    }
    setFound([...found, next])
    round.hit(found.length + 1 === WANTED ? L(`ඉතා හොඳයි! ${many} 3 ම ඇඳ ඇත`, `Excellent! You drew all 3 ${many}`) : L(`නිවැරදියි! තවත් ${WANTED - found.length - 1}ක් අඳින්න. මීළඟ කෝණයේ පළමු තිත ඔබන්න`, `Correct! Draw ${WANTED - found.length - 1} more. Tap the first dot of the next one`))
  }
  const { lines, marks } = useMemo(() => {
    const lines: Line[] = path.slice(1).map((p, i) => ({ a: DOTS[path[i]], b: DOTS[p], colour }))
    if (path.length < 3) return { lines, marks: [] }
    const small = inner(DOTS[path[1]], DOTS[path[0]], DOTS[path[2]])
    return { lines, marks: [{ at: DOTS[path[1]], ...(kind === 'reflex' ? outer(small) : small), colour, r: 0.8 }] as Mark[] }
  }, [path, colour, kind])
  return (
    <Practical
      label={L("තිත් කොටුව", 'Nine dots')} page={86} onExit={onExit}
      scene={(
        <Board
          key={game.id} pads={[{ at: [0, 1], size: [6.6, 6.6], colour: '#fffaf0' }]} lines={lines} marks={marks} closed={round.done}
          dots={DOTS.map((at, i) => ({ at, size: 0.2, colour: path.includes(i) ? '#ff8a1f' : '#2f73d0', beat: path.at(-1) === i && path.length < 3 }))}
          onTouch={(phase, at) => {
            if (phase !== 'down') return
            const i = DOTS.findIndex((d) => distance(d, at) < 1.1)
            if (i >= 0) tap(i)
          }}
        />
      )}
    >
      {round.done ? (
        <Result title={L(`${many} ඇඳ ඇත!`, `You drew the ${many}!`)} practical={practical} part={game.id} stars={round.stars} nextLabel={L("මීළඟ වර්ගයට", 'To the next type')} onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm">
          <h2>{L(<>එකිනෙකට වෙනස් {many} 3ක් අඳින්න</>, <>Draw 3 different {many}</>)}</h2>
          <div className="drawn" aria-label={`${found.length}/${WANTED}`}>
            {Array.from({ length: WANTED }, (_, i) => (
              <svg key={i} viewBox="-3 -2 6 6" className={found[i] ? 'on' : ''} aria-hidden="true">
                {DOTS.map(([x, z]) => <circle key={`${x}${z}`} cx={x} cy={z} r={0.2} />)}
                {found[i] && <polyline points={found[i].map((d) => DOTS[d].join()).join(' ')} stroke={colour} />}
              </svg>
            ))}
          </div>
          <Message round={round} />
          {full && <Next last onClick={round.finish} />}
          <div className="keys">{DOTS.map((_, i) => <button key={i} onClick={() => tap(i)}>{L(<>තිත {i + 1}</>, <>Dot {i + 1}</>)}</button>)}</div>
        </div>
      )}
    </Practical>
  )
}
