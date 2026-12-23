import { useState } from 'react'
import { L } from '../lang'
import { play } from '../lib/sound'
import Practical from '../practicals/Practical'
import { Message } from '../practicals/round'
import { HIDING, judge } from './magic'
import { FindScene } from './MagicScene'
import { ASK, useKept, usePuzzle, type PuzzleProps } from './usePuzzle'
import Won from './Won'

const SECRET = ['1', '4', '5', '6', '9']
const blockAt = (a: number) => [a, a + 1, a + 4, a + 5]

/** Page 4: besides the four coloured quarters, five more squares of four numbers make 34. */
export default function FindPuzzle({ part, onExit, onNext }: PuzzleProps) {
  const [found, setFound] = useKept<string[]>('turtle-2.1', [])
  const [chosen, setChosen] = useState<number[]>([])
  const round = usePuzzle('turtle-2', part, L('එකතුව 34 වෙන කොටු 4ක් තෝරන්න', 'Choose 4 squares that add up to 34'))
  const all = found.length === SECRET.length
  const tap = (cell: number) => {
    if (all) return
    const next = chosen.includes(cell) ? chosen.filter((c) => c !== cell) : [...chosen, cell]
    if (next.length < 4) {
      play('tap')
      setChosen(next)
      return round.say(next.length ? next.map((c) => HIDING[c]).join(' + ') + (next.length > 1 ? ` = ${next.reduce((s, c) => s + HIDING[c], 0)}` : '') : L('එකතුව 34 වෙන කොටු 4ක් තෝරන්න', 'Choose 4 squares that add up to 34'))
    }
    setChosen([])
    const sum = `${next.map((c) => HIDING[c]).join(' + ')} = ${next.reduce((s, c) => s + HIDING[c], 0)}`
    switch (judge(next, found)) {
      case 'found': {
        setFound([...found, String(Math.min(...next))])
        const left = SECRET.length - found.length - 1
        return round.hit(left ? L(`${sum}! තව ${left}යි`, `${sum}! ${left} more`) : L('පහ ම හොයාගත්තා!', 'You found all five!'), left ? 1 : 2)
      }
      case 'again': return round.slip(L('ඒක කලින් හොයාගත්තා. තව තැන් තියෙනවා', 'You found that one already. There are more'))
      case 'coloured': return round.slip(L(`${sum}. ඒ එක ම පාට කොටු 4. පාට කලවම් වෙන තැනක් හොයන්න`, `${sum}. Those 4 squares have one colour. Look where the colours mix`))
      case 'loose': return round.slip(L(`${sum}. ඒකත් 34! දැන් එක ළඟ තියෙන කොටු 4ක් (2 × 2) හොයන්න`, `${sum}. That is 34 too! Now look for 4 squares side by side (2 × 2)`))
      default: return round.slip(L(`${sum}. 34 නෙවෙයි. ආයේ බලන්න`, `${sum}. That is not 34. Try again`))
    }
  }
  const ask = () => {
    play('found')
    const next = SECRET.find((a) => !found.includes(a))!
    const [a, b] = blockAt(Number(next))
    setChosen([a, b])
    round.say(L(`මේ දෙක එක්ක යටින් තියෙන දෙකත් ගන්න`, 'Take these two, and the two below them'))
  }
  return (
    <Practical label={L('34 හොයමු', 'Find 34')} page="4" onExit={onExit} scene={<FindScene key="find" chosen={chosen} found={found} onCell={tap} />}>
      {round.done ? <Won puzzle="turtle-2" title={L('හැංගිච්ච 34 පහ ම හොයාගත්තා!', 'You found all five hidden 34s!')} onExit={onExit} onNext={onNext} /> : (
        <div className="quiz magic">
          <h2>{L('34 හැංගිලා තියෙන්නේ කොහෙද?', 'Where is 34 hiding?')}</h2>
          <p>{L(<>එක පාට කොටු 4ක එකතුව 34යි. පාට කලවම් වෙලාත් 34 හැදෙන 2 × 2 තැන් තව 5ක් හොයන්න. <b>{found.length}/5</b></>, <>The 4 squares of one colour add up to 34. Find 5 more 2 × 2 places that make 34 with mixed colours. <b>{found.length}/5</b></>)}</p>
          <Message round={round} />
          {all ? <button className="main" onClick={round.finish}>{L('කැස්බෑවාට පෙන්නමු', 'Show the turtle')}</button> : <div className="helpers"><button className="ask" onClick={ask}><i aria-hidden="true">🐢</i> {ASK}</button></div>}
          {!all && <div className="keys">{HIDING.map((n, i) => <button key={i} aria-pressed={chosen.includes(i)} onClick={() => tap(i)}>{n}</button>)}</div>}
        </div>
      )}
    </Practical>
  )
}
