import { L } from '../../lang'
import { lazy, useEffect, useMemo, useState } from 'react'
import Result from '../../screens/Result'
import Practical from '../Practical'
import { along, hat, outer, turnOf, type Opening, type Spot } from './angle'
import type { Letter, Line, Mark } from './Board'
import type { Named, NAMINGS } from './figures'
import { Ask, Message, Next, useRound, type LevelProps } from '../round'

const Board = lazy(() => import('./Board'))
const ARM = 2.9
interface Question { figure: number; text: string; options: string[]; right: string; hint: string; praise: string; wide?: boolean }

/** p. 91: the sentences to complete. */
const RULES: Omit<Question, 'figure'>[] = [
  { text: L('කෝණයක් නම් කිරීමට යොදා ගන්නා ලොකු අකුරු ගණන කීය ද?', 'How many capital letters are used to name an angle?'), options: [L('2ක්', '2'), L('3ක්', '3'), L('4ක්', '4')], right: L('3ක්', '3'), hint: L('ABC කෝණයේ අකුරු ගණන් කරන්න', 'Count the letters in angle ABC'), praise: L('නිවැරදියි! අකුරු 3කි', 'Correct! 3 letters') },
  { text: L('කෝණයක් නම් කරන අකුරු තුනෙන් මැද අකුරෙන් දැක්වෙන්නේ කුමක් ද?', 'Of the three letters, what does the mid letter indicate?'), options: [L('ශීර්ෂය', 'The vertex'), L('බාහුවක්', 'An arm')], right: L('ශීර්ෂය', 'The vertex'), hint: L('ABC කෝණයේ B ඇත්තේ කොතැන ද?', 'Where is B in angle ABC?'), praise: L('නිවැරදියි! මැද අකුරෙන් සෑම විට ම ශීර්ෂය දැක්වේ', 'Correct! The mid letter is always the vertex') },
  { text: L(`${hat('BAC')} යන්න ${hat('CAB')} ලෙස ලියූ විට දැක්වෙන්නේ එම කෝණය ම ද?`, `What if you write ${hat('BAC')} as ${hat('CAB')}?`), options: [L('එම කෝණය ම වේ', 'It is the same angle'), L('වෙනස් කෝණයකි', 'The angle is changed')], right: L('එම කෝණය ම වේ', 'It is the same angle'), hint: L('දෙකේ ම මැද අකුර A වේ. බාහු දෙක ද වෙනස් වී නැත', 'The mid letter is A in both, and the two arms are the same'), praise: L('නිවැරදියි! දෙපස අකුරු මාරු කළ ද කෝණය වෙනස් නොවේ', 'Correct! When the letters on either side are interchanged, the angle is the same') },
]
const questionsOf = ({ letters: [a, v, b], reflex }: Named, figure: number, both: boolean): Question[] => {
  const arms = (x: string, y: string, z: string) => L(`${x}${y} සහ ${x}${z}`, `${x}${y} and ${x}${z}`)
  const names = [`${a}${v}${b}`, `${v}${a}${b}`, `${a}${b}${v}`].sort().map(hat)
  const middle = L(`මැද අකුර ශීර්ෂය විය යුතු ය. මෙහි ශීර්ෂය ${v} වේ`, `The mid letter must be the vertex. Here the vertex is ${v}`)
  const plain: Question = { figure, text: both ? L('නිල් පාටින් දක්වා ඇති කෝණයේ නම කුමක් ද?', 'What is the name of the blue colour angle?') : L('මෙම කෝණයේ නම කුමක් ද?', 'What is the name of this angle?'), options: names, right: hat(`${a}${v}${b}`), hint: middle, praise: L(`නිවැරදියි! ${hat(`${a}${v}${b}`)} හෝ ${hat(`${b}${v}${a}`)}`, `Correct! ${hat(`${a}${v}${b}`)} or ${hat(`${b}${v}${a}`)}`) }
  const right = L(`${hat(`${a}${v}${b}`)} පරාවර්ත`, `${hat(`${a}${v}${b}`)} reflex`)
  const wide: Question = {
    figure, text: both ? L('රතු පාටින් දක්වා ඇති කෝණයේ නම කුමක් ද?', 'What is the name of the red colour angle?') : L('ලකුණු කර ඇති කෝණයේ නම කුමක් ද?', 'What is the name of the marked angle?'), wide: true, options: [hat(`${a}${v}${b}`), right, L(`${hat(`${v}${a}${b}`)} පරාවර්ත`, `${hat(`${v}${a}${b}`)} reflex`)], right,
    hint: L(`කෝණය සරල කෝණයකට වඩා වැඩි නම් "පරාවර්ත" යන්න ද ලිවිය යුතු ය. ${middle}`, `If it is greater than a straight angle, "reflex" must be written. ${middle}`), praise: L(`නිවැරදියි! ${right} හෝ ${hat(`${b}${v}${a}`)} පරාවර්ත`, `Correct! ${right} or ${hat(`${b}${v}${a}`)} reflex`),
  }
  return [
    { figure, text: L('මෙම කෝණයේ ශීර්ෂය කුමක් ද?', 'What is the vertex of the angle?'), options: [a, v, b].sort(), right: v, hint: L('ශීර්ෂය යනු බාහු දෙක හමු වන ස්ථානය යි', 'The vertex is the point where the two arms meet'), praise: L(`නිවැරදියි! ශීර්ෂය ${v} වේ`, `Correct! The vertex is ${v}`) },
    { figure, text: L('මෙම කෝණයේ බාහු දෙක මොනවා ද?', 'What are the arms of the angle?'), wide: true, options: [arms(a, v, b), arms(v, a, b), arms(b, a, v)].sort(), right: arms(v, a, b), hint: L(`බාහු දෙක ම ආරම්භ වන්නේ ශීර්ෂය වන ${v} ලක්ෂ්‍යයෙනි`, `Both arms start from the vertex ${v}`), praise: L(`නිවැරදියි! බාහු දෙක ${arms(v, a, b)} වේ`, `Correct! The arms are ${arms(v, a, b)}`) },
    ...(both ? [plain, wide] : [reflex ? wide : plain]),
  ]
}

/** Angles get their names from three letters. */
export default function Names({ naming, practical, onExit, onNext }: { naming: (typeof NAMINGS)[number] } & LevelProps) {
  const { figures, both } = naming
  const round = useRound(practical, naming.id, L('ඉරටු කැබලි දෙක සහ අකුරු තුන බලන්න', 'Look at the two sticks and the three letters'))
  const [at, setAt] = useState(0)
  const [right, setRight] = useState(false)
  const questions = useMemo(() => [...figures.flatMap((f, i) => questionsOf(f, i, both)), ...(both ? [] : RULES.map((r) => ({ ...r, figure: 0 })))], [figures, both])
  const question = questions[at]
  const figure = figures[question.figure]
  const last = at + 1 === questions.length
  const next = () => {
    if (last) return round.finish()
    setAt(at + 1)
    setRight(false)
    round.say(' ')
  }
  // The questions about one figure follow each other by themselves.
  const flows = right && !last && questions[at + 1].figure === question.figure
  useEffect(() => {
    if (!flows) return
    const timer = setTimeout(next, 1500)
    return () => clearTimeout(timer)
  })
  const { lines, letters, marks } = useMemo(() => {
    const [p, q] = figure.arms
    const [dp, dq] = [along([0, 0], p, ARM), along([0, 0], q, ARM)]
    const corner = [0, 1].map((k) => k - (Math.min(0, dp[k], dq[k]) + Math.max(0, dp[k], dq[k])) / 2) as Spot
    const turn = turnOf(q - p)
    const small: Opening = turn <= 180 ? { from: p, sweep: turn } : { from: q, sweep: 360 - turn }
    const lines: Line[] = [{ a: corner, b: along(corner, p, ARM) }, { a: corner, b: along(corner, q, ARM), wait: 0.2 }]
    const letters: Letter[] = [
      { at: along(corner, p, ARM + 0.45), text: figure.letters[0] }, { at: along(corner, small.from + small.sweep / 2 + 180, 0.5), text: figure.letters[1] }, { at: along(corner, q, ARM + 0.45), text: figure.letters[2] },
    ]
    const marks: Mark[] = []
    if (both || !figure.reflex) marks.push({ at: corner, ...small, colour: '#2f73d0', r: 1.05 })
    if (both || figure.reflex) marks.push({ at: corner, ...outer(small), colour: both ? '#e2332b' : '#2f73d0', r: both ? 0.8 : 1.05 })
    return { lines, letters, marks }
  }, [figure, both])
  return (
    <Practical label={L("කෝණ නම් කරමු", 'Name the angle')} page={naming.page} onExit={onExit} scene={<Board key={naming.id} pads={[{ at: [0, 1], size: [7.4, 7.4], colour: '#fffaf0' }]} lines={lines} letters={letters} marks={marks} closed={round.done} />}>
      {round.done ? (
        <Result title={L("කෝණ නම් කර ඇත!", 'You named the angles!')} practical={practical} part={naming.id} stars={round.stars} nextLabel="Next" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm letters" key={at}>
          <p className="step">{L(<>ප්‍රශ්න {at + 1}/{questions.length}</>, <>Question {at + 1}/{questions.length}</>)}</p>
          <h2>{question.text}</h2>
          <Message round={round} />
          {right ? <Next last={last} onClick={next} /> : <Ask {...question} round={round} onRight={() => setRight(true)} />}
        </div>
      )}
    </Practical>
  )
}
