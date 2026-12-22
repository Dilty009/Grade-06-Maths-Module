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
    {...props} part="1" label="ඔරලෝසුවේ කටු" page="99-101" start="ඔරලෝසුව දිහා හොඳට බලන්න" title="කටු තුන හඳුනාගත්තා!" nextLabel="ඊළඟට වේලාව කියවමු" questions={HAND_QUESTIONS}
    scene={({ at, closed }) => <ClockScene key="hands" run={at} from={HANDS[at].show.from} time={HANDS[at].show.to} closed={closed} />}
  />
)

const READINGS = FACES.map(readingOf)
export const Reading = (props: LevelProps) => (
  <Quiz
    {...props} part="2" label="වේලාව කියවමු" page="100" start="කටු තුන පිළිවෙළට කියවමු" title="ඔරලෝසු 4 ම කියෙව්වා!" nextLabel="ඊළඟට ඒකක" questions={READINGS}
    scene={({ at, closed }) => <ClockScene key="reading" time={FACES[at]} closed={closed} />}
  />
)

const ONE = { big: 1, rest: 0 }
export const Units = (props: LevelProps) => (
  <Quiz
    {...props} part="3" label="කාලය මනින ඒකක" page="98-99" start="මේ කාලය කියන්න ලේසි ම ඒකකය තෝරන්න" title="ඒකක හරියට තේරුවා!" nextLabel="ඊළඟ එකට" questions={DEEDS}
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
      {...props} part={id} label={`${big} සහ ${small}`} page={page} questions={questions} title={`${big} සහ ${small} මාරු කළා!`} nextLabel="ඊළඟ එකට"
      start={heaped ? `වැලි ගොඩේ ${small} තියෙනවා. ඒවා පැය වීදුරුවලට පුරවමු` : `එක පැය වීදුරුවක් ${big} 1යි`}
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
    {...props} part="2" label="පැය 24 ඔරලෝසුව" page="115" start="රතු අංක වලින් පස්වරු පැය ගණන් බලාගන්න පුළුවන්" title="පැය 24 ඔරලෝසුව ඉගෙන ගත්තා!" nextLabel="ඊළඟට පැය 12 ඔරලෝසුව" questions={FULL}
    scene={({ at, solved, closed }) => <ClockScene key="digital" ring time={TO_24[at]} screen={solved ? digital(TO_24[at]) : `--:${digital(TO_24[at]).slice(3)}`} closed={closed} />}
  />
)
const HALVED = TO_12.map(to12)
export const Halved = (props: LevelProps) => (
  <Quiz
    {...props} part="3" label="පැය 12 ඔරලෝසුව" page="117" start="මුලින් පෙරවරුද පස්වරුද කියලා හොයමු" title="ඔරලෝසු දෙක ම කියවන්න පුළුවන්!" nextLabel="ඊළඟ එකට" questions={HALVED}
    scene={({ at, closed }) => <ClockScene key="halved" ring time={TO_12[at]} screen={digital(TO_12[at], TO_12[at] % 60 > 0)} closed={closed} />}
  />
)

export function Dates(props: LevelProps) {
  const stamps = useMemo(() => stampsOf(new Date()), [])
  const questions = useMemo(() => stamps.map((s) => s.question), [stamps])
  return (
    <Quiz
      {...props} part="1" label="දිනය සම්මත ආකාරයට" page="118" start="කැලැන්ඩරය බලන්න" title="දිනය සම්මත ආකාරයට ලිව්වා!" nextLabel="ඊළඟ එකට" questions={questions}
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
    const minute = { fits: (n: number) => n < 60, hint: 'මිනිත්තු 0 ඉඳන් 59 වෙනකල් විතරයි', praise: 'හරි!' }
    return [
      {
        text: 'මම දවසකට පාසලේ කොච්චර වෙලා ඉන්නවද?', steps: [
          { ask: 'ඔයා පාසලට ඇතුළු වෙන්නේ කීයටද? පැය 24 ඔරලෝසුවෙන්', before: 'පැය', fits: (n) => n >= 5 && n <= 10, hint: 'උදේ වේලාවක් දාන්න', praise: 'හරි! දැන් මිනිත්තු' },
          { ask: 'ඒකේ මිනිත්තු කීයද?', before: 'මිනිත්තු', ...minute },
          { ask: 'පාසලෙන් පිට වෙන්නේ කීයටද? පැය 24 ඔරලෝසුවෙන්', before: 'පැය', fits: (n) => n >= 11 && n <= 18, hint: 'පස්වරු නම් 12ක් එකතු කරන්න. ප.ව. 1 කියන්නේ 13', praise: 'හරි! දැන් මිනිත්තු' },
          { ask: 'ඒකේ මිනිත්තු කීයද?', before: 'මිනිත්තු', ...minute },
          { ask: 'පාසලේ ඉන්න කාලය: සම්පූර්ණ පැය කීයද?', before: 'පැය', answer: Math.floor(gone / 60), hint: 'පිට වෙන වේලාවෙන් ඇතුළු වෙන වේලාව අඩු කරන්න. මිනිත්තු මදි නම් පැය 1ක් කඩන්න', praise: 'හරි! තව මිනිත්තු කීයද?' },
          { ask: 'පැය ගණනට අමතරව මිනිත්තු කීයද?', before: 'මිනිත්තු', answer: gone % 60, hint: 'සම්පූර්ණ පැය ගණන අයින් කළාම ඉතුරු මිනිත්තු', praise: `හරි! ඔයා පාසලේ පැය ${Math.floor(gone / 60)}${gone % 60 ? `යි මිනිත්තු ${gone % 60}ක්` : 'ක්'} ඉන්නවා` },
        ],
      },
      chess,
    ]
  }, [gone])
  return (
    <Quiz
      {...props} part="1" label="ගත වූ කාලය" page="119-120" start="ඔයාගේ ම පාසල් දවසෙන් පටන් ගමු" title="ගත වූ කාලය හෙව්වා!" nextLabel="ඊළඟට ඇවිදිමු, දුවමු" questions={questions}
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
