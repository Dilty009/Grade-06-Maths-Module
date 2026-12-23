import { useEffect, useState, type ReactNode } from 'react'
import { L } from '../lang'
import { still } from '../lib/motion'
import { play } from '../lib/sound'
import Pad from '../practicals/operations/Pad'
import Practical from '../practicals/Practical'
import { spaced } from '../practicals/place-value/zones'
import { Asking, Choose, Message, Next, type Round } from '../practicals/round'
import { addMirror, chain, FAMILIES, isPalindrome, mirrorOf, WORDS, type Family } from './palindrome'
import PalindromeScene from './PalindromeScene'
import { usePuzzle, type PuzzleProps } from './usePuzzle'
import Won from './Won'

const PAGES: Record<string, string> = { '1': L('8', '9'), '2': '10', '3': '11', '4': '12', '5': '12' }
const digits = (n: number) => String(n).split('')
const show = L('කැස්බෑවාට පෙන්නමු', 'Show the turtle')

interface Shown { letters: string[]; mirrored: boolean; golden: boolean }
interface GameProps { round: Round; onShow(shown: Shown): void }
const EMPTY: Shown = { letters: [], mirrored: false, golden: false }

export default function PalindromePuzzle({ part, onExit, onNext }: PuzzleProps) {
  const [shown, setShown] = useState(EMPTY)
  const round = usePuzzle('turtle-3', part, ' ')
  const family = FAMILIES.find((f) => f.id === part)
  const game = { round, onShow: setShown }
  return (
    <Practical label={L('පැලින්ඩ්‍රොමික් යන්ත්‍රය', 'The palindrome machine')} page={PAGES[part]} onExit={onExit} scene={<PalindromeScene key={part} {...shown} />}>
      {round.done ? <Won puzzle="turtle-3" title={Number(part) < 3 ? L('නියමයි! ඔයාට පැලින්ඩ්‍රොමික් අහුවුණා!', 'Excellent! You know your palindromes!') : L('යන්ත්‍රය හරියට වැඩ!', 'The machine works perfectly!')} onExit={onExit} onNext={onNext} />
        : <div className="quiz palindrome">{part === '1' ? <Words {...game} /> : part === '2' ? <Five {...game} /> : family ? <Together {...game} family={family} /> : <Machine {...game} />}</div>}
    </Practical>
  )
}

/** Do these read the same from the end? */
function Words({ round, onShow }: GameProps) {
  const [index, setIndex] = useState(0)
  const [told, setTold] = useState(false)
  const word = WORDS[index]
  useEffect(() => {
    onShow({ letters: word.letters, mirrored: told, golden: told && word.same })
  }, [word, told]) // eslint-disable-line react-hooks/exhaustive-deps
  const answer = (same: boolean, button: Element) => {
    setTold(true)
    const fact = word.same ? L('දෙපැත්තෙන් ම එක වගේ!', 'The same from both ends!') : L('අග ඉඳන් කියෙව්වාම වෙනස්', 'From the end it is different')
    if (same === word.same) round.hit(fact, 1, button)
    else round.slip(L(`කණ්ණාඩිය බලන්න. ${fact}`, `Look at the mirror. ${fact}`))
  }
  return (
    <>
      <p className="step">{index + 1}/{WORDS.length}</p>
      <h2>{L('අග ඉඳන් මුලට කියෙව්වාමත් එක වගේ ද?', 'Does it read the same from the end?')}</h2>
      <p className="bignumber word">{word.text}</p>
      <Message round={round} />
      {told ? <Next last={index === WORDS.length - 1} onClick={() => { if (index === WORDS.length - 1) return round.finish(); setIndex(index + 1); setTold(false); round.say(' ') }} />
        : <div className="options words"><button onClick={(e) => answer(true, e.currentTarget)}>{L('ඔව්', 'Yes')}</button><button onClick={(e) => answer(false, e.currentTarget)}>{L('නැහැ', 'No')}</button></div>}
    </>
  )
}

/** Five palindromic numbers of the child's own. */
function Five({ round, onShow }: GameProps) {
  const [mine, setMine] = useState<number[]>([])
  const enter = (n: number, button: Element) => {
    const same = isPalindrome(n)
    onShow({ letters: digits(n), mirrored: true, golden: same && n > 9 })
    if (n < 10) return round.slip(L('ඉලක්කම් දෙකකට වඩා ගන්න', 'Use two digits or more'))
    if (!same) return round.slip(L(`${spaced(n)} අග ඉඳන් ${digits(n).reverse().join('')}. ඒ දෙක එක වගේ නැහැ`, `From the end, ${spaced(n)} is ${digits(n).reverse().join('')}. They are different`))
    if (mine.includes(n)) return round.slip(L('ඒක දැනටමත් තියෙනවා. වෙන එකක් හිතන්න', 'You have that one. Think of another'))
    setMine([...mine, n])
    round.hit(mine.length === 4 ? L('පහ ම හරි!', 'All five are right!') : L(`${spaced(n)} පැලින්ඩ්‍රොමික් සංඛ්‍යාවක්!`, `${spaced(n)} is a palindromic number!`), mine.length === 4 ? 2 : 1, button)
  }
  return (
    <>
      <h2>{L('කැමති පැලින්ඩ්‍රොමික් සංඛ්‍යා 5ක් හදන්න', 'Make any 5 palindromic numbers')}</h2>
      <p className="pairs">{mine.map((n) => <b key={n}>{spaced(n)}</b>)}{Array.from({ length: 5 - mine.length }, (_, i) => <b key={`e${i}`} className="empty">?</b>)}</p>
      <Message round={round} />
      {mine.length === 5 ? <button className="main" onClick={round.finish}>{show}</button> : <Pad onEnter={enter} />}
    </>
  )
}

/** Turns a number round and adds, until it is a palindrome. The child does the first sums, then the machine runs alone. */
function Run({ start, before = 0, sums, round, onShow, children }: GameProps & { start: number; /** Sums that were already done. */ before?: number; /** How many sums the child does. */ sums: number; /** What comes when the palindrome is there. */ children: ReactNode }) {
  const all = chain(start)!
  const [step, setStep] = useState(0)
  const [running, setRunning] = useState(false)
  const n = all[step], last = all.length - 1, over = step === last
  useEffect(() => {
    // The starting number may be a palindrome itself, like 484. Then it still goes through the machine once.
    onShow({ letters: digits(n), mirrored: true, golden: over })
  }, [n, over]) // eslint-disable-line react-hooks/exhaustive-deps
  const on = (to: number, button?: Element) => {
    setStep(to)
    if (to === last) {
      setRunning(false)
      round.hit(L(`${spaced(all[last])} පැලින්ඩ්‍රොමික්! එකතු කිරීම් ${before + last}යි`, `${spaced(all[last])} is a palindrome, after ${before + last} ${before + last > 1 ? 'additions' : 'addition'}!`), 2, button)
    } else if (button) round.hit(L('හරි! තාම පැලින්ඩ්‍රොමික් නැහැ, තව පාරක්', 'Right! Not a palindrome yet, so once more'), 1, button)
    else play('tap')
  }
  useEffect(() => {
    if (!running || over) return
    const timer = setTimeout(() => on(step + 1), still ? 50 : last > 8 ? 650 : 1100)
    return () => clearTimeout(timer)
  }, [running, step]) // eslint-disable-line react-hooks/exhaustive-deps
  const sum = `${spaced(n)} + ${spaced(mirrorOf(n))}`
  // The machine's own sums are one step, and the palindrome belongs to the step that made it.
  const asked = !over && step < sums ? step : last <= sums ? last - 1 : 'machine'
  if (over) return <Asking of={asked} round={round}><p className="bignumber word">{spaced(n)}</p><Message round={round} />{children}</Asking>
  return (
    <Asking of={asked} round={round}>
      <p className="step">{L(`එකතු කිරීම ${before + step + 1}`, `Addition ${before + step + 1}`)}</p>
      {step < sums && !running ? (
        <>
          <Message round={round} />
          <Pad key={step} before={`${sum} =`} onEnter={(answer, button) => (answer === all[step + 1] ? on(step + 1, button) : round.slip(L('ආයේ එකතු කරලා බලන්න. එකස්ථානයෙන් පටන් ගන්න', 'Add again. Start with the ones')))} />
        </>
      ) : (
        <>
          <p className="bignumber word long">{sum}</p>
          <Message round={round} />
          {!running && <button className="main" onClick={() => { play('whoosh'); round.say(L('යන්ත්‍රය දුවනවා…', 'The machine is running…')); setRunning(true) }}>{L('යන්ත්‍රය දුවවන්න', 'Run the machine')}</button>}
        </>
      )}
    </Asking>
  )
}

/** Page 11: a number of two digits, then one of three. */
function Machine({ round, onShow }: GameProps) {
  const [stage, setStage] = useState(0)
  const [start, setStart] = useState<number | null>(null)
  const long = stage + 2
  const enter = (n: number) => {
    onShow({ letters: digits(n), mirrored: true, golden: isPalindrome(n) })
    if (digits(n).length !== long) return round.slip(L(`ඉලක්කම් ${long}ක සංඛ්‍යාවක් දෙන්න`, `Give a number with ${long} digits`))
    if (isPalindrome(n)) return round.slip(L(`${n} දැනටමත් පැලින්ඩ්‍රොමික්! වෙන එකක් දෙන්න`, `${n} is a palindrome already! Give another`))
    if (!chain(n)) return round.slip(L(`${n} පුදුම එකක්! ඒකෙන් පැලින්ඩ්‍රොමික් එකක් තාම කවුරුත් හොයාගෙන නැහැ. වෙන එකක් දෙන්න`, `${n} is a strange one! Nobody has found its palindrome yet. Give another`))
    play('place')
    round.say(L('පෙරළලා එකතු කරමු', 'Turn it round and add'))
    setStart(n)
  }
  if (start === null) {
    return (
      <>
        <h2>{L(`යන්ත්‍රයට දාන්න කැමති ඉලක්කම් ${long}ක සංඛ්‍යාවක් දෙන්න`, `Give the machine any number with ${long} digits`)}</h2>
        <p>{L('යන්ත්‍රය ඒක පෙරළලා එකතු කරනවා, පැලින්ඩ්‍රොමික් එකක් එනකල්', 'It turns the number round and adds, until a palindrome comes out')}</p>
        <Message round={round} />
        <Pad onEnter={enter} />
      </>
    )
  }
  return (
    <Run key={start} start={start} sums={3} round={round} onShow={onShow}>
      <Next last={stage === 1} onClick={() => { if (stage === 1) return round.finish(); setStage(1); setStart(null); onShow(EMPTY); round.say(' ') }} />
    </Run>
  )
}

/** Page 12: five numbers that end in the same palindrome, what they have in common, and others like them. */
function Together({ family, round, onShow }: GameProps & { family: Family }) {
  const { numbers, meet, features, others, strangers } = family
  const [index, setIndex] = useState(0)
  const [stage, setStage] = useState<'sums' | 'run' | 'features' | 'others' | 'end'>('sums')
  const n = numbers[index]
  useEffect(() => {
    // The next number waits until the praise was read.
    if (stage === 'sums' && !round.praised) onShow({ letters: digits(n), mirrored: true, golden: false })
  }, [n, stage, round.praised]) // eslint-disable-line react-hooks/exhaustive-deps
  const go = (to: typeof stage) => { play('tap'); round.say(' '); setStage(to) }
  const list = <p className="pairs">{numbers.map((m, i) => <b key={m} className={stage === 'sums' && i > index ? 'empty' : ''}>{m}</b>)}</p>
  if (stage === 'run') return <Asking of="run" round={round}><Run start={meet} before={1} sums={family.id === '4' ? 2 : 1} round={round} onShow={onShow}><Next last={false} onClick={() => go('features')} /></Run></Asking>
  if (stage === 'sums') {
    return (
      <Asking of={index} round={round}>
        <h2>{L('හැම එකක් ම පෙරළලා එකතු කරන්න', 'Turn each one round and add')}</h2>
        {list}
        <Message round={round} />
        <Pad key={n} before={`${n} + ${String(mirrorOf(n)).padStart(3, '0')} =`} onEnter={(answer, button) => {
          if (answer !== addMirror(n)) return round.slip(L('ආයේ එකතු කරලා බලන්න. එකස්ථානයෙන් පටන් ගන්න', 'Add again. Start with the ones'))
          if (index < numbers.length - 1) {
            setIndex(index + 1)
            return round.hit(index ? L(`ආයෙත් ${meet}!`, `${meet} again!`) : L(`${meet}. ඊළඟ එක බලමු`, `${meet}. Now the next one`), 1, button)
          }
          round.hit(L(`පහ ම ${meet}! දැන් යන්ත්‍රය`, `All five make ${meet}! Now the machine`), 2, button)
          setStage('run')
        }} />
      </Asking>
    )
  }
  if (stage === 'features') {
    return (
      <>
        <h2>{L('මේ සංඛ්‍යා පහේ ම තියෙන පොදු ලක්ෂණ මොනවද?', 'What do these five numbers have in common?')}</h2>
        {list}
        <div className="wordy"><Choose items={features.all} right={features.right} hint={L('හැම සංඛ්‍යාවක් ම බලන්න.', 'Check every number.')} praise={L('හරියට ම හරි!', 'Exactly right!')} round={round} onChange={() => {}} onRight={() => setTimeout(() => { round.say(' '); setStage('others') }, still ? 0 : 1200)} /></div>
        <Message round={round} />
      </>
    )
  }
  return (
    <>
      <h2>{L('ඒ ලක්ෂණ ම තියෙන වෙන සංඛ්‍යා තෝරන්න', 'Choose other numbers like them')}</h2>
      <p>{features.right.join(' · ')}</p>
      {stage === 'others' ? <Choose items={[...others, ...strangers].sort((a, b) => a - b).map(String)} right={others.map(String)} hint={L('ලක්ෂණ ටික ආයේ බලන්න.', 'Look at the features again.')} praise={L(`මේවත් ${meet} වෙනවා!`, `These make ${meet} too!`)} round={round} onChange={(c) => { const m = c.at(-1); if (m) onShow({ letters: digits(Number(m)), mirrored: true, golden: false }) }} onRight={() => setStage('end')} />
        : <p className="pairs">{others.map((m) => <b key={m}>{m}</b>)}</p>}
      <Message round={round} />
      {stage === 'end' && <button className="main" onClick={round.finish}>{show}</button>}
    </>
  )
}
