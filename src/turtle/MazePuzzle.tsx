import { useState } from 'react'
import { L } from '../lang'
import { play } from '../lib/sound'
import Practical from '../practicals/Practical'
import { Message } from '../practicals/round'
import { hintFor, isNext, isOut, lastOf, leftAfter, MAZES, waysOut } from './maze'
import MazeScene from './MazeScene'
import { ASK, useKept, usePuzzle, type PuzzleProps } from './usePuzzle'
import Won from './Won'

const NAME = L('අඩු කිරීමේ වංකගිරිය', 'The subtraction maze')

/** The little turtle hops from stone to stone, and each stone takes its number away. */
export default function MazePuzzle({ part, onExit, onNext }: PuzzleProps) {
  const maze = MAZES.find((m) => m.id === part)!
  const { stones, target, start, size } = maze
  const [path, setPath] = useKept<number[]>(`turtle-6.${part}`, [start])
  const [glow, setGlow] = useState<number | null>(null)
  /** The turtle has said how much is still to go. The next time it shows a stone. */
  const [thought, setThought] = useState(false)
  const first = maze.shown.length ? L('පොතේ ඇති කහ පාට මාර්ගය දිගේ යන්න', 'Follow the yellow path of the book') : L('ළඟ ඇති ගලක් ඔබන්න', 'Tap a stone next to the turtle')
  const round = usePuzzle('turtle-6', part, first)
  const out = isOut(maze, path)
  const left = leftAfter(maze, path)
  const here = path.at(-1)!

  const go = (stone: number) => {
    if (out) return
    setGlow(null)
    setThought(false)
    if (path.includes(stone)) {
      if (stone === here) return
      play('whoosh')
      setPath(path.slice(0, path.indexOf(stone) + 1))
      return round.say(L('නැවත පැමිණියා. වෙනත් මාර්ගයක් බලමු', 'Back again. Let us try another way'))
    }
    if (!isNext(maze, here, stone)) return round.say(L('කැස්බෑ පැටියාට පැනිය හැක්කේ ඉහළ, පහළ සහ දෙපැත්තේ ළඟ ම ඇති ගල්වලට පමණි', 'The little turtle can only hop to the next stone up, down or to a side'))
    const next = [...path, stone]
    const now = leftAfter(maze, next)
    setPath(next)
    if (isOut(maze, next)) return round.hit(L(`හරියට ම ${target}! දොර විවෘත විය!`, `Exactly ${target}! The way out is open!`))
    play('place')
    if (stone === lastOf(maze)) return round.slip(L(`දොර ළඟ අගය ${now} වේ. එය ${target} විය යුතු ය. ආපසු යෑමට, පැමිණි මාර්ගයේ ගලක් ඔබන්න`, `${now} at the way out, but we need ${target}. Tap a stone of your path to go back`))
    if (now < target) return round.slip(L(`දැන් අගය ${now} වේ. එය ${target}ට වඩා අඩු ය! ආපසු යෑමට, පැමිණි මාර්ගයේ ගලක් ඔබන්න`, `${now} is already less than ${target}! Tap a stone of your path to go back`))
    round.say(`${left} − ${stones[stone]} = ${now}`)
  }
  const ask = () => {
    play('found')
    if (!thought) {
      setThought(true)
      return round.say(left > target ? L(`දැන් අගය ${left} වේ. ${target} ලැබීමට හරියට ම තව ${left - target}ක් අඩු විය යුතු ය`, `Now it is ${left}. Exactly ${left - target} more must go to reach ${target}`) : L('මෙම මාර්ගය වැරදි ය. ආපසු යමු', 'This way does not work. Let us go back'))
    }
    const hint = hintFor(maze, path)
    const stone = 'next' in hint ? hint.next : hint.back
    setGlow(stone)
    round.say('next' in hint ? L(`${stones[stone]} ඇති ගලට පනින්න`, `Hop to the stone with ${stones[stone]}`) : L(`${stones[stone]} ඇති ගලට ආපසු යන්න. එතැන් සිට නිවැරදි මාර්ගයක් ඇත`, `Go back to the stone with ${stones[stone]}. There is a way from there`))
  }
  const again = () => { play('whoosh'); setPath([start]); setGlow(null); setThought(false); round.say(first) }
  const sum = path.map((i) => stones[i]).join(' − ')
  const ways = waysOut(maze).length
  return (
    <Practical label={NAME} page="17" onExit={onExit} scene={<MazeScene key={part} maze={maze} path={path} left={left} glow={glow} out={out} onStone={go} />}>
      {round.done ? (
        <Won puzzle="turtle-6" title={L('වංකගිරියෙන් පිටතට පැමිණ ඇත!', 'Out of the maze!')} onExit={onExit} onNext={onNext}>
          <p className="chain"><b>{sum} ={"\u00a0"}{target}</b></p>
          {ways > 1 && <p>{L(`මෙම වංකගිරියෙන් පිටතට යා හැකි මාර්ග ${ways}ක් ඇත. අනෙක් මාර්ග ද සෙවිය හැකි ද?`, `There are ${ways} ways out of this one. Can you find the others too?`)}</p>}
        </Won>
      ) : (
        <div className="quiz magic">
          <h2>{L(`${stones[start]}න් පටන් ගෙන, ගල්වල ඇති සංඛ්‍යා අඩු කරමින්, හරියට ම ${target} ඉතිරි වන මාර්ගය සොයන්න`, `Go from ${stones[start]} down to ${target}`)}</h2>
          <p className="chain"><b>{sum}{path.length > 1 && ` =\u00a0${left}`}</b></p>
          <Message round={round} />
          {out ? <><button className="main" onClick={round.finish}>{L('කැස්බෑවාට පෙන්වමු', 'Show the turtle')}</button><button className="quiet" onClick={again}>{L('මුල සිට', 'Start again')}</button></> : (
            <div className="helpers"><button className="ask" onClick={ask}><i aria-hidden="true">🐢</i> {ASK}</button><button className="quiet" onClick={again}>{L('මුල සිට', 'Start again')}</button></div>
          )}
          {!out && <div className="keys">{stones.map((n, i) => (isNext(maze, here, i) || path.includes(i)) && i !== here && <button key={i} onClick={() => go(i)}>{L(`${Math.floor(i / size) + 1} වන පේළිය, ${(i % size) + 1} වන තීරුව: ${n}`, `Row ${Math.floor(i / size) + 1}, column ${(i % size) + 1}: ${n}`)}</button>)}</div>}
        </div>
      )}
    </Practical>
  )
}
