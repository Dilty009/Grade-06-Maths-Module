import { useState } from 'react'
import { ADDING, SUBTRACTING } from '../catalog'
import Lesson, { type Section } from '../Lesson'
import { ADDITIONS, SUBTRACTIONS } from './harvest'
import Harvest from './Harvest'

const JOBS: Record<string, typeof ADDITIONS> = { [ADDING]: ADDITIONS, [SUBTRACTING]: SUBTRACTIONS }
const SECTIONS: Section[] = [
  {
    id: ADDING, tone: 'green', title: 'අස්වැන්න එකතු කරමු', about: 'තක්කාලි 10ක් එකතු වුණාම මල්ලක්. මලු 10ක් වුණාම පෙට්ටියක්!',
    art: <span className="fan tiles" aria-hidden="true"><i>8</i><i>+</i><i>5</i></span>,
  },
  {
    id: SUBTRACTING, tone: 'rose', title: 'අස්වැන්න විකුණමු', about: 'තක්කාලි මදි වුණොත් පෙට්ටියක් කඩලා 10ක් ගන්න.',
    art: <span className="fan tiles" aria-hidden="true"><i>8</i><i>-</i><i>5</i></span>,
  },
]

export default function Operations({ title, onExit }: { title: string; onExit(): void }) {
  const [open, setOpen] = useState<{ activity: string; index: number } | null>(null)
  if (!open) return <Lesson title={title} sections={SECTIONS} onPick={(activity, index) => setOpen({ activity, index })} onExit={onExit} />
  const { activity, index } = open
  const jobs = JOBS[activity]
  return (
    <Harvest
      key={`${activity}${index}`} job={jobs[index]} practical={activity} onExit={() => setOpen(null)}
      onNext={index + 1 < jobs.length ? () => setOpen({ activity, index: index + 1 }) : undefined}
    />
  )
}
