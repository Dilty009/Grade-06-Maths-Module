import { L } from '../lang'
import { useMemo, useState, type ReactNode } from 'react'
import { ACTIVITIES } from './catalog'
import Lesson, { type Section } from './Lesson'
import type { Question } from './question'
import Quiz, { type QuizState } from './Quiz'
import type { LevelProps } from './round'

/** A level that is a row of questions, each with something to show on the table. */
export interface QuizLevel<Show> {
  id: string
  page: string
  label: string
  start: string
  title: string
  rounds: { question: Question; show: Show | ((state: QuizState) => Show) }[]
}
interface Props<Show> {
  title: string
  onExit(): void
  sections: Section[]
  /** A level left undefined is played in another way. */
  levels: Record<string, (QuizLevel<Show> | undefined)[]>
  /** Draws what a round shows. `turn` changes with the question. */
  draw(show: Show, turn: string, closed: boolean): ReactNode
  /** Levels that are played in another way. */
  other?(activity: string, index: number, props: LevelProps): ReactNode
}

function Level<Show>({ level, draw, ...props }: { level: QuizLevel<Show>; draw: Props<Show>['draw'] } & LevelProps) {
  const questions = useMemo(() => level.rounds.map((r) => r.question), [level])
  return (
    <Quiz
      {...props} part={level.id} label={level.label} page={level.page} start={level.start} title={level.title} nextLabel={L("ඊළඟ එකට", 'Next one')} questions={questions}
      scene={(state) => {
        const { show } = level.rounds[state.at]
        return draw(typeof show === 'function' ? (show as (state: QuizState) => Show)(state) : show, `${props.practical}${level.id}-${state.at}`, state.closed)
      }}
    />
  )
}

/** A lesson page whose levels are mostly questions. */
export default function QuizLesson<Show>({ title, onExit, sections, levels, draw, other }: Props<Show>) {
  const [open, setOpen] = useState<{ activity: string; index: number } | null>(null)
  if (!open) return <Lesson title={title} sections={sections} onPick={(activity, index) => setOpen({ activity, index })} onExit={onExit} />
  const { activity, index } = open
  const count = ACTIVITIES.find((a) => a.id === activity)!.parts.length
  const props = {
    practical: activity,
    onExit: () => setOpen(null),
    onNext: index + 1 < count ? () => setOpen({ activity, index: index + 1 }) : undefined,
  }
  const level = levels[activity]?.[index]
  return level ? <Level key={activity + index} level={level} draw={draw} {...props} /> : other?.(activity, index, props)
}
