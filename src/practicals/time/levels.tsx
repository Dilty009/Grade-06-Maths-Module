import { count, L } from '../../lang'
import { lazy, useMemo, useState } from 'react'
import type { LevelProps } from '../round'
import { at as clockAt, chess, CHESS, DEEDS, digital, FACES, HANDS, readingOf, shownTiles, stampsOf, TO_12, to12, TO_24, to24 } from './clock'
import { amountsOf, questionsOf, totalOf, type Conversion } from './convert'
import Quiz from '../Quiz'
import type { Question } from '../question'

const ClockScene = lazy(() => import('./ClockScene'))
const GlassScene = lazy(() => import('./GlassScene'))
const DateScene = lazy(() => import('./DateScene'))

const HAND_QUESTIONS = HANDS.map((h) => h.question)
export const Hands = (props: LevelProps) => (
  <Quiz
    {...props} part="1" label={L("ඔරලෝසුවේ කටු", 'Hands of the clock')} page="99-101" start={L("ඔරලෝසුව දිහා හොඳට බලන්න", 'Look at the clock carefully')} title={L("කටු තුන හඳුනාගත්තා!", 'You know the three hands!')} nextLabel={L("ඊළඟට වේලාව කියවමු", 'Next, let us read the time')} questions={HAND_QUESTIONS}
    scene={({ at, closed }) => <ClockScene key="hands" run={at} from={HANDS[at].show.from} time={HANDS[at].show.to} closed={closed} />}
  />
)

const READINGS = FACES.map(readingOf)
export const Reading = (props: LevelProps) => (
  <Quiz
    {...props} part="2" label={L("වේලාව කියවමු", 'Reading the time')} page="100" start={L("කටු තුන පිළිවෙළට කියවමු", 'Let us read the three hands in order')} title={L("ඔරලෝසු 4 ම කියෙව්වා!", 'You read all 4 clocks!')} nextLabel={L("ඊළඟට ඒකක", 'Next, the units')} questions={READINGS}
    scene={({ at, closed }) => <ClockScene key="reading" time={FACES[at]} closed={closed} />}
  />
)

const ONE = { big: 1, rest: 0 }
export const Units = (props: LevelProps) => (
  <Quiz
    {...props} part="3" label={L("කාලය මනින ඒකක", 'Units of measuring time')} page="98-99" start={L("මේ කාලය කියන්න ලේසි ම ඒකකය තෝරන්න", 'Choose the unit that is best for telling this time')} title={L("ඒකක හරියට තේරුවා!", 'You chose the units well!')} nextLabel={L("ඊළඟ එකට", 'Next one')} questions={DEEDS}
    scene={({ closed }) => <GlassScene key="units" amount={ONE} per={0} heaped={false} counted parted total={60} totalKnown={false} closed={closed} />}
  />
)

/** One relation between two units, in one direction. */
export function Convert({ conversion, ...props }: { conversion: Conversion } & LevelProps) {
  const questions = useMemo(() => questionsOf(conversion), [conversion])
  const amounts = useMemo(() => amountsOf(conversion), [conversion])
  const { id, page, big, small, per, way } = conversion
  const heaped = way === 'down' || way === 'split'
  return (
    <Quiz
      {...props} part={id} label={L(`${big} සහ ${small}`, `${big} and ${small}`)} page={page} questions={questions} title={L(`${big} සහ ${small} මාරු කළා!`, `You converted ${big} and ${small}!`)} nextLabel={L("ඊළඟ එකට", 'Next one')}
      start={heaped ? L(`වැලි ගොඩේ ${small} තියෙනවා. ඒවා පැය වීදුරුවලට පුරවමු`, `There are ${small} in the sand pile. Let us fill them into hourglasses`) : L(`එක පැය වීදුරුවක් ${big} 1යි`, `One hourglass is ${count(1, big)}`)}
      scene={({ at, step, solved, closed }) => {
        // The first question starts by asking how many small units are in a big one.
        const done = step - (at === 0 ? 1 : 0)
        return <GlassScene key={`${id}-${at}`} amount={amounts[at]} per={per} heaped={heaped} counted={done > 0} parted={solved} total={totalOf(amounts[at], per)} totalKnown={heaped || solved} closed={closed} />
      }}
    />
  )
}

const FULL = TO_24.map(to24)
export const Digital = (props: LevelProps) => (
  <Quiz
    {...props} part="2" label={L("පැය 24 ඔරලෝසුව", '24 - hour clock')} page="115" start={L("රතු අංක වලින් පස්වරු පැය ගණන් බලාගන්න පුළුවන්", 'The red numbers show the hours of the p.m. times')} title={L("පැය 24 ඔරලෝසුව ඉගෙන ගත්තා!", 'You learnt the 24 - hour clock!')} nextLabel={L("ඊළඟට පැය 12 ඔරලෝසුව", 'Next, the 12 - hour clock')} questions={FULL}
    scene={({ at, solved, closed }) => <ClockScene key="digital" ring time={TO_24[at]} screen={solved ? digital(TO_24[at]) : `--:${digital(TO_24[at]).slice(3)}`} closed={closed} />}
  />
)
const HALVED = TO_12.map(to12)
export const Halved = (props: LevelProps) => (
  <Quiz
    {...props} part="3" label={L("පැය 12 ඔරලෝසුව", '12 - hour clock')} page="117" start={L("මුලින් පෙරවරුද පස්වරුද කියලා හොයමු", 'First let us find out whether it is a.m. or p.m.')} title={L("ඔරලෝසු දෙක ම කියවන්න පුළුවන්!", 'You can read both clocks!')} nextLabel={L("ඊළඟ එකට", 'Next one')} questions={HALVED}
    scene={({ at, closed }) => <ClockScene key="halved" ring time={TO_12[at]} screen={digital(TO_12[at], TO_12[at] % 60 > 0)} closed={closed} />}
  />
)

export function Dates(props: LevelProps) {
  const stamps = useMemo(() => stampsOf(new Date()), [])
  const questions = useMemo(() => stamps.map((s) => s.question), [stamps])
  return (
    <Quiz
      {...props} part="1" label={L("දිනය සම්මත ආකාරයට", 'The date in standard form')} page="118" start={L("කැලැන්ඩරය බලන්න", 'Look at the calendar')} title={L("දිනය සම්මත ආකාරයට ලිව්වා!", 'You wrote the dates in standard form!')} nextLabel={L("ඊළඟ එකට", 'Next one')} questions={questions}
      scene={({ at, step, closed }) => {
        const { tiles } = stamps[at]
        return <DateScene key={`date${at}`} tiles={tiles} shown={shownTiles(tiles, step)} day={tiles.includes('-') && step > 2 ? Number(tiles.slice(8)) : null} closed={closed} />
      }}
    />
  )
}

/** pp. 119-120: the child's own school day, then the chess tournament. */
export function Elapsed(props: LevelProps) {
  const [mine, setMine] = useState([7, 30, 13, 30])
  const [inHour, inMinute, outHour, outMinute] = mine
  const gone = (outHour - inHour) * 60 + outMinute - inMinute
  const questions = useMemo((): Question[] => {
    const minute = { fits: (n: number) => n < 60, hint: L('මිනිත්තු 0 ඉඳන් 59 වෙනකල් විතරයි', 'Minutes go only from 0 to 59'), praise: L('හරි!', 'Correct!') }
    return [
      {
        text: L('මම දවසකට පාසලේ කොච්චර වෙලා ඉන්නවද?', 'How long do I stay at school each day?'), steps: [
          { ask: L('ඔයා පාසලට ඇතුළු වෙන්නේ කීයටද? පැය 24 ඔරලෝසුවෙන්', 'At what time do you attend school? Use the 24 - hour clock'), before: L('පැය', 'Hours'), fits: (n) => n >= 5 && n <= 10, hint: L('උදේ වේලාවක් දාන්න', 'Give a time in the morning'), praise: L('හරි! දැන් මිනිත්තු', 'Correct! Now the minutes') },
          { ask: L('ඒකේ මිනිත්තු කීයද?', 'How many minutes?'), before: L('මිනිත්තු', 'Minutes'), ...minute },
          { ask: L('පාසලෙන් පිට වෙන්නේ කීයටද? පැය 24 ඔරලෝසුවෙන්', 'At what time do you leave school? Use the 24 - hour clock'), before: L('පැය', 'Hours'), fits: (n) => n >= 11 && n <= 18, hint: L('පස්වරු නම් 12ක් එකතු කරන්න. ප.ව. 1 කියන්නේ 13', 'For p.m., add 12. 1 p.m. is 13'), praise: L('හරි! දැන් මිනිත්තු', 'Correct! Now the minutes') },
          { ask: L('ඒකේ මිනිත්තු කීයද?', 'How many minutes?'), before: L('මිනිත්තු', 'Minutes'), ...minute },
          { ask: L('පාසලේ ඉන්න කාලය: සම්පූර්ණ පැය කීයද?', 'The time you stay in school: how many full hours?'), before: L('පැය', 'Hours'), answer: Math.floor(gone / 60), hint: L('පිට වෙන වේලාවෙන් ඇතුළු වෙන වේලාව අඩු කරන්න. මිනිත්තු මදි නම් පැය 1ක් කඩන්න', 'Subtract the time you attend school from the time you leave. If there are not enough minutes, carry 1 hour'), praise: L('හරි! තව මිනිත්තු කීයද?', 'Correct! How many more minutes?') },
          { ask: L('පැය ගණනට අමතරව මිනිත්තු කීයද?', 'How many minutes besides the hours?'), before: L('මිනිත්තු', 'Minutes'), answer: gone % 60, hint: L('සම්පූර්ණ පැය ගණන අයින් කළාම ඉතුරු මිනිත්තු', 'The minutes left after taking away the full hours'), praise: L(`හරි! ඔයා පාසලේ පැය ${Math.floor(gone / 60)}${gone % 60 ? `යි මිනිත්තු ${gone % 60}ක්` : 'ක්'} ඉන්නවා`, `Correct! You stay in school for ${count(Math.floor(gone / 60), 'hours')}${gone % 60 ? ` and ${count(gone % 60, 'minutes')}` : ''}`) },
        ],
      },
      chess,
    ]
  }, [gone])
  return (
    <Quiz
      {...props} part="1" label={L("ගත වූ කාලය", 'Elapsed time')} page="119-120" start={L("ඔයාගේ ම පාසල් දවසෙන් පටන් ගමු", 'Let us start with your own school day')} title={L("ගත වූ කාලය හෙව්වා!", 'You found the elapsed time!')} nextLabel={L("ඊළඟට ඇවිදිමු, දුවමු", 'Next, let us walk and run')} questions={questions}
      onAnswer={(at, step, given) => { if (at === 0 && step < 4) setMine(mine.map((m, i) => (i === step ? Number(given) : m))) }}
      scene={({ at, step, solved, closed }) => {
        const [from, to] = at ? [CHESS.from, CHESS.to] : [clockAt(inHour, inMinute), clockAt(outHour, outMinute)]
        const ended = at ? step > 1 : step > 3
        const begun = at ? step > 0 : step > 1
        return <ClockScene key={`elapsed${at}`} ring board={at === 1} time={ended ? to : from} span={solved ? { from, to } : undefined} screen={ended ? `${digital(from)}-${digital(to)}` : begun ? digital(from) : '--:--'} closed={closed} />
      }}
    />
  )
}
