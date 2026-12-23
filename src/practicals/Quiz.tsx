import { L } from '../lang'
import { useState, type ReactNode } from 'react'
import Result from '../screens/Result'
import Pad from './operations/Pad'
import Practical from './Practical'
import { Ask, Asking, Choose, Message, Next, useRound, type LevelProps } from './round'
import { isRight, missingZero, type Question } from './question'

export interface QuizState {
  at: number
  /** Steps answered in this question. */
  step: number
  solved: boolean
  closed: boolean
  /** What is chosen so far, where several are. */
  chosen: string[]
}
interface Props extends LevelProps {
  part: string
  label: string
  page: string
  start: string
  title: string
  nextLabel: string
  questions: Question[]
  scene(state: QuizState): ReactNode
  /** Told about every right answer. */
  onAnswer?(at: number, step: number, given: number | string): void
}

/** Questions that are answered step by step while the table shows what they are about. */
export default function Quiz({ part, label, page, start, title, nextLabel, questions, scene, onAnswer, practical, onExit, onNext }: Props) {
  const round = useRound(practical, part, start)
  const [at, setAt] = useState(0)
  const [step, setStep] = useState(0)
  const [chosen, setChosen] = useState<string[]>([])
  const { text, steps } = questions[at]
  const solved = step === steps.length
  const now = steps[Math.min(step, steps.length - 1)]
  const last = at + 1 === questions.length
  const pass = (given: number | string) => {
    onAnswer?.(at, step, given)
    setStep(step + 1)
  }
  return (
    <Practical label={label} page={page} onExit={onExit} scene={scene({ at, step, solved, closed: round.done, chosen })}>
      {round.done ? (
        <Result title={title} practical={practical} part={part} stars={round.stars} nextLabel={nextLabel} onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm" key={at}>
          {questions.length > 1 && <p className="step">{L(<>ප්‍රශ්න {at + 1}/{questions.length}</>, <>Question {at + 1}/{questions.length}</>)}</p>}
          <Asking of={Math.min(step, steps.length - 1)} round={round}>
          <h2>{(!solved && now.ask) || text}</h2>
          <Message round={round} />
          {solved ? <Next last={last} onClick={() => { if (last) return round.finish(); setAt(at + 1); setStep(0); setChosen([]); round.say(' ') }} />
            : now.options ? <Ask key={step} options={now.options} right={now.right!} hint={now.hint} praise={now.praise} round={round} onRight={pass} />
              : now.pick ? <Choose key={step} items={now.pick} right={now.right!} hint={now.hint} praise={now.praise} round={round} onChange={setChosen} onRight={() => pass(now.right!.join())} />
              : (
                <Pad
                  key={step} before={now.before} after={now.after} zeros={!!now.zeros}
                  onEnter={(n, button, typed) => {
                    if (!isRight(now, n)) return round.slip(now.hint)
                    const missing = missingZero(now, typed)
                    if (missing) return round.say(missing)
                    round.hit(now.praise, step + 1 === steps.length ? 2 : 1, button)
                    pass(n)
                  }}
                />
              )}
          </Asking>
        </div>
      )}
    </Practical>
  )
}
