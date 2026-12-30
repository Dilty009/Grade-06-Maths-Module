import { L, pageBefore } from '../../lang'
import { lazy, useMemo, useState, type ReactNode } from 'react'
import { ACTIVITIES, ESTIMATE_SEEDS, ESTIMATE_SIGHTS, ROUND_HUNDREDS, ROUND_RAIN, ROUND_TENS } from '../catalog'
import Lesson, { type Section } from '../Lesson'
import Quiz from '../Quiz'
import type { LevelProps } from '../round'
import { seedQuestions, SIGHTS } from './estimates'
import { HUNDREDS, PLACES, RAIN, TENS, WALKS, type RoundLevel } from './numbers'

const RainScene = lazy(() => import('./RainScene'))
const HillScene = lazy(() => import('./HillScene'))
const SeedScene = lazy(() => import('./SeedScene'))
const SightScene = lazy(() => import('./SightScene'))

function Seeds(props: LevelProps) {
  return (
    <Quiz
      {...props} part="1" label={L("බීජ නිමානය", 'Estimating seeds')} page={pageBefore('133-135')} start={L("බීජ සියල්ල එකින් එක ගණන් කිරීම අවශ්‍ය නැත", 'You do not have to count all the seeds one by one')} title={L("බීජ ගණන නිමානය කර ඇත!", 'You estimated the seeds!')} nextLabel="Next" questions={seedQuestions}
      scene={({ at, step, closed }) => <SeedScene key={`seed${at}`} at={at} step={step} closed={closed} />}
    />
  )
}

function Look({ index, ...props }: { index: number } & LevelProps) {
  const { id, sight, page, label, question } = SIGHTS[index]
  const questions = useMemo(() => [question], [question])
  return (
    <Quiz
      {...props} part={id} label={label} page={page} start={L("කුඩා කොටසක් ගණන් කර, මුළු ගණන නිමානය කරමු", 'Count a small section and estimate the total')} title={L("එකින් එක ගණන් නොකර ම නිමානය කර ඇත!", 'You estimated it without counting one by one!')} nextLabel="Next" questions={questions}
      scene={({ step, closed }) => <SightScene key={sight} sight={sight} step={step} closed={closed} />}
    />
  )
}

function Rain(props: LevelProps) {
  const [goals, setGoals] = useState<Record<number, number>>({})
  return (
    <Quiz
      {...props} part="1" label={L("වැස්සක් පැමිණේ!", 'Here comes the rain!')} page={pageBefore('138-140')} start={L("ඔබ සතු ව කුඩයක් නැත! ආසන්න ම ගොඩනැගිල්ලට දුවමු", 'No umbrella! Run to the nearest place')} title={L("නොතෙමී ගොඩනැගිල්ලට පැමිණ ඇත!", 'You are safe from the rain!')} nextLabel="Next" questions={RAIN}
      onAnswer={(at, _, given) => { if (typeof given === 'string') setGoals({ ...goals, [at]: PLACES.indexOf(given) * 10 }) }}
      scene={({ at, solved, closed }) => (at < WALKS.length
        ? <RainScene key={`rain${at}`} walked={WALKS[at]} goal={goals[at] ?? null} closed={closed} />
        : <HillScene key={`after${at}`} hill={AFTER[at - WALKS.length]} signs={SHOWN} rolled={solved} closed={closed} />)}
    />
  )
}
const SHOWN = { low: true, high: true, middle: true }
const AFTER = [17, 32, 45].map((n) => ({ unit: 10 as const, balls: [n] }))

function Hills({ level, unit, ...props }: { level: RoundLevel; unit: number } & LevelProps) {
  const questions = useMemo(() => level.rounds.map((r) => r.question), [level])
  return (
    <Quiz
      {...props} part={level.id} label={level.label} page={level.page} questions={questions} title={L(`ආසන්න ${unit}ට වටයා ඇත!`, `You rounded off to the nearest ${unit}!`)} nextLabel="Next"
      start={L("බෝලය පෙරළෙන්නේ ආසන්න ම ගුණාකාරයට ය. හරි මැද නම් ඉදිරියට පෙරළේ", 'The ball rolls to the nearest multiple. From the middle it goes forward')}
      scene={({ at, step, solved, closed }) => {
        const { hill, open } = level.rounds[at]
        const all = open || solved
        // Rs. 682 finds the two multiples and the middle one by one.
        const slow = questions[at].steps.length > 3
        return <HillScene key={`hill${at}`} hill={hill} signs={{ low: all || (slow && step > 0), high: all || (slow && step > 1), middle: all || (slow && step > 2) }} rolled={solved} closed={closed} />
      }}
    />
  )
}

const art = (a: ReactNode, b: ReactNode, c: ReactNode) => <span className="fan tiles" aria-hidden="true"><i>{a}</i><i>{b}</i><i>{c}</i></span>
const SECTIONS: Section[] = [
  { id: ESTIMATE_SEEDS, tone: 'green', title: L('බීජ කීයක් පමණ ඇත් ද?', 'About how many seeds?'), about: L('එක් කෝප්පයක බීජ ගණන් කර, මුළු මල්ලේ ම ඇති බීජ ගණන නිමානය කරන්න.', 'Count one cup and estimate the seeds in the whole bag.'), art: art('🌱', '×', '🥤') },
  { id: ESTIMATE_SIGHTS, tone: 'gold', title: L('බැලූ බැල්මට කීය ද?', 'How many, at a glance?'), about: L('තෙල් බැරලය, වෙසක් කූඩු, පොල් වත්ත සහ රථ ගාල. කුඩා කොටසක් ඇසුරෙන් මුළු ගණන නිමානය කරන්න.', 'The oil barrel, lanterns, coconut estate and car park. Find the total from a small section.'), art: art('🛢️', '🌴', '🚗') },
  { id: ROUND_RAIN, tone: 'blue', title: L('වැස්සෙන් ආරක්ෂා වෙමු', 'Run from the rain'), about: L('අතරමග දී වැස්සක් පැමිණේ! ආසන්න ම ගොඩනැගිල්ල කුමක් ද?', 'It starts to rain on the way! Which is the nearest building?'), art: art('🌧️', '🏃', '🏫') },
  { id: ROUND_TENS, tone: 'rose', title: L('ආසන්න 10ට පෙරළෙමු', 'Roll to the nearest 10'), about: L('කන්දේ සිට අතහරින බෝලය, ආසන්න ම දහයේ ගුණාකාරයට පෙරළේ.', 'Let go of the ball on the hill, and it rolls to the nearest ten.'), art: art(30, '34', 40) },
  { id: ROUND_HUNDREDS, tone: 'violet', title: L('ආසන්න 100ට පෙරළෙමු', 'Roll to the nearest 100'), about: L('කැටයේ රු. 682ක් ඇත. බැංකුවට දැමිය යුතු මුදල කීය ද?', 'There is Rs. 682 in the till. How much should be deposited in the bank?'), art: art(600, '682', 700) },
]

export default function Rounding({ title, onExit }: { title: string; onExit(): void }) {
  const [open, setOpen] = useState<{ activity: string; index: number } | null>(null)
  if (!open) return <Lesson title={title} sections={SECTIONS} onPick={(activity, index) => setOpen({ activity, index })} onExit={onExit} />
  const { activity, index } = open
  const count = ACTIVITIES.find((a) => a.id === activity)!.parts.length
  const shared = {
    practical: activity,
    onExit: () => setOpen(null),
    onNext: index + 1 < count ? () => setOpen({ activity, index: index + 1 }) : undefined,
  }
  switch (activity) {
    case ESTIMATE_SEEDS: return <Seeds {...shared} />
    case ESTIMATE_SIGHTS: return <Look key={index} index={index} {...shared} />
    case ROUND_RAIN: return <Rain {...shared} />
    case ROUND_TENS: return <Hills key={index} level={TENS[index]} unit={10} {...shared} />
    default: return <Hills key={index} level={HUNDREDS[index]} unit={100} {...shared} />
  }
}
