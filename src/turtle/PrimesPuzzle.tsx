import { L } from '../lang'
import Pad from '../practicals/operations/Pad'
import Practical from '../practicals/Practical'
import { Asking, Message } from '../practicals/round'
import { afloat, firstOf, PRIMES, WAVES } from './divide'
import PrimesScene from './PrimesScene'
import { useKept, usePuzzle, type PuzzleProps } from './usePuzzle'
import Won from './Won'

/** Activity 13: what 2, 3, 5 and 7 do not divide is a prime. */
export default function PrimesPuzzle({ part, onExit, onNext }: PuzzleProps) {
  /** Four waves, then 1 leaves, then the primes are counted. */
  const [at, setAt] = useKept(`turtle-9.${part}`, 0)
  const round = usePuzzle('turtle-9', part, L('බෙදෙන සංඛ්‍යා වතුරේ ගිල්වමු!', 'Let us sink the numbers that can be divided!'))
  const wave = WAVES[at], one = at === WAVES.length, count = at === WAVES.length + 1, over = at > WAVES.length + 1
  const enter = (n: number, button: Element) => {
    if (wave) {
      const right = firstOf(at)
      if (n !== right) return round.slip(n === wave ? L(`${wave} ප්‍රථමක සංඛ්‍යාවකි. එය නොගිලේ`, `${wave} is a prime number. It does not sink`) : n % wave || !n ? L(`${n}, ${wave}න් ඉතිරියක් නොමැති ව නොබෙදේ`, `${n} is not divisible by ${wave}`) : !afloat(at).includes(n) ? L(`${n} දැනටමත් ගිලී ඇත`, `${n} has sunk already`) : L(`${n} ගිලේ. එහෙත් ඊට වඩා කුඩා සංඛ්‍යාවක් ඇත`, `${n} will sink, but a smaller one comes first`))
      setAt(at + 1)
      return round.hit(L(`නිවැරදියි! ${wave}න් බෙදෙන සංඛ්‍යා සියල්ල ගිලේ`, `Right! All that ${wave} divides are sinking`), 1, button)
    }
    if (one) {
      if (n !== 1) return round.slip(L('ප්‍රථමක සංඛ්‍යාවකට එකිනෙකට වෙනස් සාධක දෙකක් තිබිය යුතු ය. එක් සාධකයක් පමණක් ඇති සංඛ්‍යාව සොයන්න', 'A prime number has exactly two factors. Which one has only one?'))
      setAt(at + 1)
      return round.hit(L('නිවැරදියි! 1ට ඇත්තේ එක් සාධකයක් පමණි. එබැවින් එය ප්‍රථමක සංඛ්‍යාවක් නොවේ', 'Right! 1 has only one factor, so it is not a prime'), 1, button)
    }
    if (n !== PRIMES.length) return round.slip(L('පේළියෙන් පේළිය ගණන් කරන්න. පළමු පේළියේ 4ක් ඇත', 'Count row by row. There are 4 in the first row'))
    setAt(at + 1)
    round.hit(L(`නිවැරදියි! ප්‍රථමක සංඛ්‍යා ${n}කි!`, `Right! ${n} prime numbers!`), 2, button)
  }
  return (
    <Practical label={L('ප්‍රථමක සංඛ්‍යා', 'Prime numbers')} page="39" onExit={onExit} scene={<PrimesScene key={part} waves={at} />}>
      {round.done ? (
        <Won puzzle="turtle-9" title={L('100 දක්වා ප්‍රථමක සංඛ්‍යා 25කි!', '25 prime numbers up to 100!')} onExit={onExit} onNext={onNext}><p>{PRIMES.join(', ')}</p></Won>
      ) : (
        <div className="quiz magic zero">
          <Asking of={Math.min(at, WAVES.length + 1)} round={round}>
          <h2>{wave ? L(`තවමත් පාවෙන සංඛ්‍යා අතරින්, ${wave} හැර ${wave}න් බෙදෙන කුඩා ම සංඛ්‍යාව කුමක් ද?`, `Besides ${wave}, which is the smallest floating number that ${wave} divides?`) : one ? L('පාවෙන සංඛ්‍යා අතරින්, ප්‍රථමක නොවන සංඛ්‍යාව කුමක් ද?', 'One more is not a prime. Which one?') : count ? L('ඉතිරි වී ඇති ප්‍රථමක සංඛ්‍යා ගණන කීය ද?', 'How many prime numbers are left?') : L('ප්‍රථමක සංඛ්‍යා 25කි!', '25 prime numbers!')}</h2>
          <Message round={round} />
          {over ? <><button className="main" onClick={round.finish}>{L('කැස්බෑවාට පෙන්වමු', 'Show the turtle')}</button><button className="quiet" onClick={() => { setAt(0); round.say(' ') }}>{L('මුල සිට', 'Start again')}</button></> : <Pad key={at} onEnter={enter} />}
          </Asking>
        </div>
      )}
    </Practical>
  )
}
