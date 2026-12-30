import { L } from '../../lang'
import { lazy, useMemo, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import Practical from '../Practical'
import type { Spot } from './angle'
import type { Line, Mark, Pad } from './Board'
import { DRAWINGS, PAIRS, type Figure } from './figures'
import { Ask, Message, Next, useRound, type LevelProps } from '../round'

const Board = lazy(() => import('./Board'))
const CELL: Spot = [1.78, 2.9]
const CELLS: Spot[] = DRAWINGS.map((_, i) => (i < 4 ? [(i - 1.5) * 1.92, -0.75] : [(i - 5) * 2.2, 2.55]))
const SCALE = 0.0128

const laid = DRAWINGS.map((figure: Figure, i) => {
  const all = [...figure.lines, ...(figure.curves ?? [])].flat()
  const middle = [0, 1].map((k) => (Math.min(...all.map((p) => p[k])) + Math.max(...all.map((p) => p[k]))) / 2)
  const put = (p: Spot): Spot => [CELLS[i][0] + (p[0] - middle[0]) * SCALE, CELLS[i][1] + (p[1] - middle[1]) * SCALE]
  return {
    lines: figure.lines.flatMap((path) => path.slice(1).map((p, k): Line => ({ a: put(path[k]), b: put(p), wait: i * 0.12 }))),
    curves: (figure.curves ?? []).map((points) => ({ points: points.map(put) })),
  }
})
const LINES = laid.flatMap((f) => f.lines)
const CURVES = laid.flatMap((f) => f.curves)

/** Which drawings show an angle? */
export function PickAngles({ practical, onExit, onNext }: LevelProps) {
  const round = useRound(practical, '1', L('කෝණයක් දැකිය හැකි රූප සියල්ල ඔබන්න', 'Tap all the figures where you see an angle'))
  const [picked, setPicked] = useState<number[]>([])
  const [right, setRight] = useState(false)
  const toggle = (i: number) => {
    if (right) return
    play('place')
    setPicked(picked.includes(i) ? picked.filter((p) => p !== i) : [...picked, i])
  }
  const check = (button: Element) => {
    if (picked.some((i) => !DRAWINGS[i].angle)) return round.slip(L('වක්‍ර රේඛාවකින් කෝණයක් නොසෑදේ. ඒ සඳහා සරල රේඛා දෙකක් හමු විය යුතු ය', 'A curved line does not form an angle. Two straight lines have to meet'))
    if (DRAWINGS.some((d, i) => d.angle && !picked.includes(i))) return round.slip(L('තවත් රූප ඇත. සරල රේඛා දෙකක් හමු වන ස්ථාන සොයන්න', 'There are more. Find where two straight lines meet'))
    round.hit(L('නිවැරදියි! සරල රේඛා දෙකක් හමු වූ විට කෝණයක් සෑදේ. එම රේඛා දෙක බාහු ලෙස ද, හමු වන ස්ථානය ශීර්ෂය ලෙස ද හැඳින්වේ', 'Correct! An angle is formed when two straight lines meet. The lines are the arms, and the point where they meet is the vertex'), 2, button)
    setRight(true)
  }
  const pads = CELLS.map((at, i): Pad => ({ at, size: CELL, colour: picked.includes(i) ? (right ? '#a9e5b0' : '#ffd65a') : '#fffaf0' }))
  return (
    <Practical
      label={L("කෝණයක් ද?", 'Is it an angle?')} page={76} onExit={onExit}
      scene={(
        <Board
          key="pick" pads={pads} lines={LINES} curves={CURVES} closed={round.done}
          onTouch={(phase, [x, z]) => {
            if (phase !== 'down') return
            const i = CELLS.findIndex((c) => Math.abs(c[0] - x) < CELL[0] / 2 && Math.abs(c[1] - z) < CELL[1] / 2)
            if (i >= 0) toggle(i)
          }}
        />
      )}
    >
      {round.done ? (
        <Result title={L("කෝණ හඳුනා ගෙන ඇත!", 'You know the angles!')} practical={practical} part="1" stars={round.stars} nextLabel="Next" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm">
          <h2>{L('කෝණයක් ඇත්තේ කුමන රූපවල ද?', 'Which figures are angles?')}</h2>
          <Message round={round} />
          {right ? <Next last onClick={round.finish} /> : <button className="main" onClick={(e) => check(e.currentTarget)}>{L('පිළිතුර පරීක්ෂා කරන්න', 'Check my answer')}</button>}
          <div className="keys">{CELLS.map((_, i) => <button key={i} aria-pressed={picked.includes(i)} onClick={() => toggle(i)}>{L(<>රූපය {i + 1}</>, <>Figure {i + 1}</>)}</button>)}</div>
        </div>
      )}
    </Practical>
  )
}

const SIDES: Spot[] = [[-1.92, 1], [1.92, 1]]
const NAMES = [L('වම් පස කෝණය', 'The left one'), L('කෝණ දෙක සමාන ය', 'Both are equal'), L('දකුණු පස කෝණය', 'The right one')]

/** Two angles side by side. */
export function Bigger({ practical, onExit, onNext }: LevelProps) {
  const round = useRound(practical, '2', L('බාහුවල දිග නොසලකා, බාහු දෙක අතර විවෘත වී ඇති ප්‍රමාණය බලන්න', 'Do not look at how long the arms are, but at how wide they open'))
  const [at, setAt] = useState(0)
  const [right, setRight] = useState(false)
  const pair = PAIRS[at]
  const answer = NAMES[pair[0].sweep > pair[1].sweep ? 0 : pair[0].sweep === pair[1].sweep ? 1 : 2]
  const { lines, marks } = useMemo(() => {
    const lines: Line[] = []
    const marks: Mark[] = []
    pair.forEach((angle, i) => {
      // The corner moves so that both arms fit on the sheet. Equal angles have arms of different lengths, as in the book.
      const length = i && pair[0].sweep === pair[1].sweep ? 1.5 : 2.3
      const ends = [angle.from, angle.from + angle.sweep].map((d) => [Math.cos((d * Math.PI) / 180) * length, -Math.sin((d * Math.PI) / 180) * length])
      const corner = SIDES[i].map((c, k) => c - (Math.min(0, ends[0][k], ends[1][k]) + Math.max(0, ends[0][k], ends[1][k])) / 2) as Spot
      ends.forEach((e, k) => lines.push({ a: corner, b: [corner[0] + e[0], corner[1] + e[1]], wait: i * 0.3 + k * 0.1 }))
      marks.push({ at: corner, ...angle, colour: i ? '#8a4fb5' : '#ff8a1f', r: angle.sweep < 60 ? 1.35 : 0.62 })
    })
    return { lines, marks }
  }, [pair])
  const last = at + 1 === PAIRS.length
  return (
    <Practical
      label={L("විශාල කෝණය", 'The larger angle')} page={78} onExit={onExit}
      scene={<Board key="pairs" lines={lines} marks={marks} closed={round.done} pads={SIDES.map((spot, i) => ({ at: spot, size: [3.6, 6], colour: right && (answer === NAMES[1] || answer === NAMES[i * 2]) ? '#a9e5b0' : '#fffaf0' }))} />}
    >
      {round.done ? (
        <Result title={L("කෝණ සසඳා ඇත!", 'You compared the angles!')} practical={practical} part="2" stars={round.stars} nextLabel="Next" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm" key={at}>
          <p className="step">{L(<>ප්‍රශ්න {at + 1}/{PAIRS.length}</>, <>Question {at + 1}/{PAIRS.length}</>)}</p>
          <h2>{L('පාට කර ඇති කෝණ දෙකෙන් විශාල කෝණය කුමක් ද?', 'Which is the larger angle out of the two coloured ones?')}</h2>
          <Message round={round} />
          {right ? <Next last={last} onClick={() => { if (last) return round.finish(); setAt(at + 1); setRight(false); round.say(' ') }} />
            : <Ask wide options={NAMES} right={answer} hint={L("පාට කර ඇති කොටස වැඩියෙන් විවෘත වී ඇත්තේ කුමන කෝණයේ ද?", 'In which one is the coloured part open wider?')} praise={answer === NAMES[1] ? L('නිවැරදියි! බාහු කෙටි වුවත් කෝණ දෙක සමාන ය', 'Correct! The arms are shorter, but the angles are equal') : L('නිවැරදියි! එම කෝණය වැඩියෙන් විවෘත වී ඇත', 'Correct! That one opens wider')} round={round} onRight={() => setRight(true)} />}
        </div>
      )}
    </Practical>
  )
}
