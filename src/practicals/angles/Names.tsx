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
  { text: 'කෝණයක් නම් කරන්න ලොකු අකුරු කීයක් ඕනද?', options: ['2ක්', '3ක්', '4ක්'], right: '3ක්', hint: 'ABC කෝණයේ අකුරු ගණන් කරන්න', praise: 'හරි! අකුරු 3ක්' },
  { text: 'අකුරු තුනෙන් මැද අකුර තියෙන්නේ කොහෙද?', options: ['ශීර්ෂයේ', 'බාහුවේ'], right: 'ශීර්ෂයේ', hint: 'ABC කෝණයේ B තියෙන්නේ කොහෙද?', praise: 'හරි! මැද අකුර හැම වෙලාවෙ ම ශීර්ෂය' },
  { text: `${hat('BAC')} කියලා ලිව්වත් ${hat('CAB')} කියලා ලිව්වත්?`, options: ['ඒ කෝණය ම යි', 'වෙනස් කෝණයක්'], right: 'ඒ කෝණය ම යි', hint: 'මැද අකුර දෙකේ ම A. බාහු දෙකත් එක ම යි', praise: 'හරි! දෙපැත්තේ අකුරු මාරු වුණත් කෝණය එක ම යි' },
]
const questionsOf = ({ letters: [a, v, b], reflex }: Named, figure: number, both: boolean): Question[] => {
  const arms = (x: string, y: string, z: string) => `${x}${y} සහ ${x}${z}`
  const names = [`${a}${v}${b}`, `${v}${a}${b}`, `${a}${b}${v}`].sort().map(hat)
  const middle = `මැද අකුර ශීර්ෂය වෙන්න ඕන. මෙතන ශීර්ෂය ${v}`
  const plain: Question = { figure, text: both ? 'නිල් පාට කෝණයේ නම මොකක්ද?' : 'මේ කෝණයේ නම මොකක්ද?', options: names, right: hat(`${a}${v}${b}`), hint: middle, praise: `හරි! ${hat(`${a}${v}${b}`)}, නැත්නම් ${hat(`${b}${v}${a}`)}` }
  const right = `${hat(`${a}${v}${b}`)} පරාවර්ත`
  const wide: Question = {
    figure, text: both ? 'රතු පාට කෝණයේ නම මොකක්ද?' : 'ලකුණු කරලා තියෙන කෝණයේ නම මොකක්ද?', wide: true, options: [hat(`${a}${v}${b}`), right, `${hat(`${v}${a}${b}`)} පරාවර්ත`], right,
    hint: `සරල කෝණයකට වඩා වැඩි නම් "පරාවර්ත" කියලා ලියන්න ඕන. ${middle}`, praise: `හරි! ${right}, නැත්නම් ${hat(`${b}${v}${a}`)} පරාවර්ත`,
  }
  return [
    { figure, text: 'කෝණයේ ශීර්ෂය මොකක්ද?', options: [a, v, b].sort(), right: v, hint: 'ශීර්ෂය කියන්නේ බාහු දෙක හමු වෙන තැන', praise: `හරි! ශීර්ෂය ${v}` },
    { figure, text: 'කෝණයේ බාහු මොනවද?', wide: true, options: [arms(a, v, b), arms(v, a, b), arms(b, a, v)].sort(), right: arms(v, a, b), hint: `බාහු දෙක ම පටන් ගන්නේ ශීර්ෂය වන ${v} වලින්`, praise: `හරි! බාහු ${arms(v, a, b)}` },
    ...(both ? [plain, wide] : [reflex ? wide : plain]),
  ]
}

/** Angles get their names from three letters. */
export default function Names({ naming, practical, onExit, onNext }: { naming: (typeof NAMINGS)[number] } & LevelProps) {
  const { figures, both } = naming
  const round = useRound(practical, naming.id, 'ලී කෑලි දෙකයි, අකුරු තුනයි බලන්න')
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
    <Practical label="කෝණයට නමක්" page={naming.page} onExit={onExit} scene={<Board key={naming.id} pads={[{ at: [0, 1], size: [7.4, 7.4], colour: '#fffaf0' }]} lines={lines} letters={letters} marks={marks} closed={round.done} />}>
      {round.done ? (
        <Result title="කෝණවලට නම් දුන්නා!" practical={practical} part={naming.id} stars={round.stars} nextLabel="ඊළඟ එකට" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm letters" key={at}>
          <p className="step">ප්‍රශ්න {at + 1}/{questions.length}</p>
          <h2>{question.text}</h2>
          <Message round={round} />
          {right ? <Next last={last} onClick={next} /> : <Ask {...question} round={round} onRight={() => setRight(true)} />}
        </div>
      )}
    </Practical>
  )
}
