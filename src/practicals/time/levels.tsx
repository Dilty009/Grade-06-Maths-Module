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
    {...props} part="1" label={L("ඔරලෝසුවේ කටු", 'Hands of the clock')} page="99-101" start={L("ඔරලෝසුව දෙස හොඳින් බලන්න", 'Look at the clock carefully')} title={L("කටු තුන හඳුනා ගෙන ඇත!", 'You know the three hands!')} nextLabel={L("මීළඟට වේලාව කියවමු", 'Next, let us read the time')} questions={HAND_QUESTIONS}
    scene={({ at, closed }) => <ClockScene key="hands" run={at} from={HANDS[at].show.from} time={HANDS[at].show.to} closed={closed} />}
  />
)

const READINGS = FACES.map(readingOf)
export const Reading = (props: LevelProps) => (
  <Quiz
    {...props} part="2" label={L("වේලාව කියවමු", 'Reading the time')} page="100" start={L("කටු තුන පිළිවෙළට කියවමු", 'Let us read the three hands in order')} title={L("ඔරලෝසු 4 ම කියවා ඇත!", 'You read all 4 clocks!')} nextLabel={L("මීළඟට ඒකක", 'Next, the units')} questions={READINGS}
    scene={({ at, closed }) => <ClockScene key="reading" time={FACES[at]} closed={closed} />}
  />
)

const ONE = { big: 1, rest: 0 }
export const Units = (props: LevelProps) => (
  <Quiz
    {...props} part="3" label={L("කාලය මනින ඒකක", 'Units of measuring time')} page="98-99" start={L("කාලය දැක්වීමට වඩාත් සුදුසු ඒකකය තෝරන්න", 'Choose the unit that is best for telling this time')} title={L("ඒකක නිවැරදි ව තෝරා ඇත!", 'You chose the units well!')} nextLabel="Next" questions={DEEDS}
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
      {...props} part={id} label={L(`${big} සහ ${small}`, `${big} and ${small}`)} page={page} questions={questions} title={L(`${big} සහ ${small} එකිනෙකට හරවා ඇත!`, `You converted ${big} and ${small}!`)} nextLabel="Next"
      start={heaped ? L(`වැලි ගොඩෙන් දැක්වෙන්නේ ${small} ය. ඒවා පැය වීදුරුවලට පුරවමු`, `There are ${small} in the sand pile. Let us fill them into hourglasses`) : L(`එක් පැය වීදුරුවකින් ${big} 1ක් දැක්වේ`, `One hourglass is ${count(1, big)}`)}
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
    {...props} part="2" label={L("පැය 24 ඔරලෝසුව", '24 - hour clock')} page="115" start={L("පස්වරු පැය ගණන රතු අංකවලින් දැක්වේ", 'The red numbers show the hours of the p.m. times')} title={L("පැය 24 ඔරලෝසුව කියවීමට ඉගෙන ගෙන ඇත!", 'You learnt the 24 - hour clock!')} nextLabel={L("මීළඟට පැය 12 ඔරලෝසුව", 'Next, the 12 - hour clock')} questions={FULL}
    scene={({ at, solved, closed }) => <ClockScene key="digital" ring time={TO_24[at]} screen={solved ? digital(TO_24[at]) : `--:${digital(TO_24[at]).slice(3)}`} closed={closed} />}
  />
)
const HALVED = TO_12.map(to12)
export const Halved = (props: LevelProps) => (
  <Quiz
    {...props} part="3" label={L("පැය 12 ඔරලෝසුව", '12 - hour clock')} page="117" start={L("පළමුව පෙරවරු ද, පස්වරු ද යන්න සොයමු", 'First let us find out whether it is a.m. or p.m.')} title={L("ඔරලෝසු දෙක ම කියවීමට ඉගෙන ගෙන ඇත!", 'You can read both clocks!')} nextLabel="Next" questions={HALVED}
    scene={({ at, closed }) => <ClockScene key="halved" ring time={TO_12[at]} screen={digital(TO_12[at], TO_12[at] % 60 > 0)} closed={closed} />}
  />
)

export function Dates(props: LevelProps) {
  const stamps = useMemo(() => stampsOf(new Date()), [])
  const questions = useMemo(() => stamps.map((s) => s.question), [stamps])
  return (
    <Quiz
      {...props} part="1" label={L("දිනය සම්මත ආකාරයට", 'The date in standard form')} page="118" start={L("දින දර්ශනය බලන්න", 'Look at the calendar')} title={L("දිනය සම්මත ආකාරයට ලියා ඇත!", 'You wrote the dates in standard form!')} nextLabel="Next" questions={questions}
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
    const minute = { zeros: 'must' as const, fits: (n: number) => n < 60, hint: L('මිනිත්තු ගණන 0 සිට 59 දක්වා පමණක් විය යුතු ය', 'Minutes go only from 0 to 59'), praise: L('නිවැරදියි!', 'Correct!') }
    return [
      {
        text: L('ඔබ දිනකට පාසලේ ගත කරන කාලය කොපමණ ද?', 'How long do I stay at school each day?'), steps: [
          { ask: L('ඔබ පාසලට ඇතුළු වන වේලාව, පැය 24 ඔරලෝසුවට අනුව ලියන්න', 'At what time do you attend school? Use the 24 - hour clock'), before: L('පැය', 'Hours'), zeros: 'must', fits: (n) => n >= 5 && n <= 10, hint: L('උදෑසන වේලාවක් යොදන්න', 'Give a time in the morning'), praise: L('නිවැරදියි! දැන් මිනිත්තු ගණන', 'Correct! Now the minutes') },
          { ask: L('ඔබ පාසලට ඇතුළු වන වේලාවේ මිනිත්තු ගණන කීය ද?', 'How many minutes?'), before: L('මිනිත්තු', 'Minutes'), ...minute },
          { ask: L('ඔබ පාසලෙන් පිට වන වේලාව, පැය 24 ඔරලෝසුවට අනුව ලියන්න', 'At what time do you leave school? Use the 24 - hour clock'), before: L('පැය', 'Hours'), zeros: 'must', fits: (n) => n >= 11 && n <= 18, hint: L('පස්වරු නම් 12ක් එකතු කරන්න. ප.ව. 1 යනු 13 යි', 'For p.m., add 12. 1 p.m. is 13'), praise: L('නිවැරදියි! දැන් මිනිත්තු ගණන', 'Correct! Now the minutes') },
          { ask: L('ඔබ පාසලෙන් පිට වන වේලාවේ මිනිත්තු ගණන කීය ද?', 'How many minutes?'), before: L('මිනිත්තු', 'Minutes'), ...minute },
          { ask: L('ඔබ පාසලේ ගත කරන කාලයේ සම්පූර්ණ පැය ගණන කීය ද?', 'The time you stay in school: how many full hours?'), before: L('පැය', 'Hours'), answer: Math.floor(gone / 60), hint: L('පිට වන වේලාවෙන් ඇතුළු වන වේලාව අඩු කරන්න. මිනිත්තු ප්‍රමාණවත් නොවේ නම් පැය 1ක් ගන්න', 'Subtract the time you attend school from the time you leave. If there are not enough minutes, carry 1 hour'), praise: L('නිවැරදියි! ඉතිරි මිනිත්තු ගණන කීය ද?', 'Correct! How many more minutes?') },
          { ask: L('සම්පූර්ණ පැය ගණනට අමතර ව ඇති මිනිත්තු ගණන කීය ද?', 'How many minutes besides the hours?'), before: L('මිනිත්තු', 'Minutes'), answer: gone % 60, zeros: 'may', hint: L('සම්පූර්ණ පැය ගණන ඉවත් කළ විට ඉතිරි වන මිනිත්තු ගණන සොයන්න', 'The minutes left after taking away the full hours'), praise: L(`නිවැරදියි! ඔබ පාසලේ ගත කරන කාලය පැය ${Math.floor(gone / 60)}${gone % 60 ? `යි මිනිත්තු ${gone % 60}යි` : 'කි'}`, `Correct! You stay in school for ${count(Math.floor(gone / 60), 'hours')}${gone % 60 ? ` and ${count(gone % 60, 'minutes')}` : ''}`) },
        ],
      },
      chess,
    ]
  }, [gone])
  return (
    <Quiz
      {...props} part="1" label={L("ගත වූ කාලය", 'Elapsed time')} page="119-120" start={L("ඔබේ ම පාසල් දවසෙන් ආරම්භ කරමු", 'Let us start with your own school day')} title={L("ගත වූ කාලය සොයා ඇත!", 'You found the elapsed time!')} nextLabel={L("මීළඟට ඇවිදිමු, දුවමු", 'Next, let us walk and run')} questions={questions}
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
