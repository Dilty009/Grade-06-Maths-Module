import { L } from '../../lang'
import { lazy, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { farmStars } from '../operations/harvest'
import Practical from '../Practical'
import { between, flawIn, marksOf, nameOn, type Gap, type GapLevel } from './line'

const PondScene = lazy(() => import('./PondScene'))

function hint(flaw: ReturnType<typeof flawIn>, { a, b, only }: Gap, name: (n: number) => string, things: string) {
  if (flaw === 'end') return L(`කොඩි තියෙන ${name(a)} සහ ${name(b)} ගන්න එපා. ඒ දෙක අතර ඒවා විතරයි`, `Do not take ${name(a)} and ${name(b)}, where the flags are. Only the ones between them`)
  if (flaw === 'outside') return L('කොඩි දෙකෙන් එළියේ මලක් තියෙනවා', 'There is a flower outside the two flags')
  if (flaw === 'sign') return only === '+' ? L('ධන නිඛිල තියෙන්නේ බිංදුවට දකුණු පැත්තේ', 'The positive integers are to the right of zero') : L('සෘණ නිඛිල තියෙන්නේ බිංදුවට වම් පැත්තේ', 'The negative integers are to the left of zero')
  return L(`තව ${things} තියෙනවා. හොඳට බලන්න`, `There are more ${things}. Look carefully`)
}

/** Lotus flowers are opened on every integer between two flags. */
export default function GapPond({ level, practical, onExit, onNext }: { level: GapLevel; practical: string; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const [at, setAt] = useState(0)
  const [picked, setPicked] = useState<number[]>([])
  const [path, setPath] = useState<(number | null)[]>([level.gaps[0].a])
  const [right, setRight] = useState(false)
  const [mistakes, setMistakes] = useState(0)
  const [message, setMessage] = useState(L('නෙළුම් කොළ ඔබලා මල් පුබුදවන්න. ආයේ ඔබපුවාම මල අයින් වෙනවා', 'Tap the lily pads to make the flowers open. Tap again to take a flower away'))
  const name = (n: number) => nameOn(level.line, n)
  const things = level.line.names ? L('අකුරු', 'letters') : L('නිඛිල', 'integers')
  const gap = level.gaps[at] as Gap | undefined
  const stars = farmStars(mistakes)

  const toggle = (n: number) => {
    if (right) return
    play('place')
    setPicked(picked.includes(n) ? picked.filter((p) => p !== n) : [...picked, n])
  }
  const check = (button: Element) => {
    const flaw = flawIn(gap!, picked)
    if (flaw) {
      play('wrong')
      oops()
      setMistakes(mistakes + 1)
      return setMessage(hint(flaw, gap!, name, things))
    }
    const all = between(gap!)
    play('right')
    cheer(2, button)
    setRight(true)
    setPath([...all, gap!.b])
    setMessage(all.length ? L(`හරි! ${all.map(name).join(', ')}`, `Correct! ${all.map(name).join(', ')}`) : L(`හරි! ${name(gap!.a)} සහ ${name(gap!.b)} එක ළඟ තියෙන්නේ. ඒවා අනුයාත නිඛිල`, `Correct! ${name(gap!.a)} and ${name(gap!.b)} are next to each other. They are consecutive integers`))
  }
  const next = () => {
    play('tap')
    const following = level.gaps[at + 1] as Gap | undefined
    setAt(at + 1)
    setPicked([])
    setRight(false)
    if (!following) return void record({ practical, part: level.id, stars, feeling: 0 })
    setPath([following.a])
    setMessage(L('එකක්වත් නැති වෙන්නත් පුළුවන්', 'There may be none at all'))
  }
  return (
    <Practical
      label={L("කොඩි දෙකක් අතර", 'Between two flags')} page={level.page} onExit={onExit}
      scene={<PondScene key={`${practical}${level.id}`} line={level.line} path={path} picked={picked} ends={gap && [gap.a, gap.b]} onPick={gap && !right ? toggle : undefined} />}
    >
      {!gap ? (
        <Result title={L(`පොකුණ ${level.id} දිනුවා!`, `You won pond ${level.id}!`)} practical={practical} part={level.id} stars={stars} nextLabel={L("ඊළඟ පොකුණට", 'To the next pond')} onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm pond" key={at}>
          <p className="step">{L(<>ප්‍රශ්න {at + 1}/{level.gaps.length}</>, <>Question {at + 1}/{level.gaps.length}</>)}</p>
          <h2>{L(<><b>{name(gap.a)}</b> සහ <b>{name(gap.b)}</b> අතර තියෙන {gap.only ? <b>{gap.only === '+' ? 'ධන නිඛිල' : 'සෘණ නිඛිල'}</b> : things} ඔක්කොම හොයන්න</>, <>Find all the {gap.only ? <b>{gap.only === '+' ? 'positive integers' : 'negative integers'}</b> : things} between <b>{name(gap.a)}</b> and <b>{name(gap.b)}</b></>)}</h2>
          <p className="message" role="status"><span key={message}>{message}</span></p>
          {right ? <button className="main" onClick={next}>{at + 1 === level.gaps.length ? L('Result එක බලමු', 'See the result') : L('ඊළඟ ප්‍රශ්නය', 'Next question')}</button>
            : <button className="main" onClick={(e) => check(e.currentTarget)}>{L('හරිද බලමු', 'Check my answer')}</button>}
          {!right && <div className="keys">{marksOf(level.line).map((n, i) => <button key={n} aria-pressed={picked.includes(n)} onClick={() => toggle(n)}>{L(<>ලකුණ {i + 1}</>, <>Mark {i + 1}</>)}</button>)}</div>}
        </div>
      )}
    </Practical>
  )
}
