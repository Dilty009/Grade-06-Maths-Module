import { useState } from 'react'
import { L } from '../lang'
import { play } from '../lib/sound'
import Practical from '../practicals/Practical'
import { Message } from '../practicals/round'
import { hintFor, isFull, isSolved, LARGE, lineDone, lines, put, SMALL, type Filled, type Line } from './magic'
import MagicScene from './MagicScene'
import { ASK, useKept, usePuzzle, type PuzzleProps } from './usePuzzle'
import Won from './Won'

const nameOf = ({ kind, index }: Line) => {
  const n = index + 1
  switch (kind) {
    case 'row': return L(`${n} වෙනි පේළිය`, `row ${n}`)
    case 'column': return L(`${n} වෙනි තීරුව`, `column ${n}`)
    case 'block': return L(`${['කහ', 'නිල්', 'රෝස', 'දම්'][index]} පාට කොටු 4`, `the 4 ${['yellow', 'blue', 'pink', 'purple'][index]} squares`)
    default: return L('විකර්ණය', 'the diagonal')
  }
}

/** Filling a magic square with stones. */
export default function MagicPuzzle({ puzzle, part, onExit, onNext }: PuzzleProps & { puzzle: number }) {
  const practical = `turtle-${puzzle}`
  const board = (puzzle === 1 ? SMALL : LARGE).find((b) => b.id === part)!
  const { size, target, given } = board
  const [filled, setFilled] = useKept<Filled>(`${practical}.${part}`, given)
  const [held, setHeld] = useState<number | null>(null)
  /** The cell that the turtle has already given a thought about. */
  const [thought, setThought] = useState<number | null>(null)
  const [glow, setGlow] = useState<number[]>([])
  const round = usePuzzle(practical, part, L('ගලක් කොටුවකට අදින්න', 'Drag a stone onto a cell'))
  const [solved, setSolved] = useState(() => isSolved(board, filled))
  const done = (f: Filled) => lines(size).filter((l) => lineDone(l, f, target))

  const place = (stone: number, cell: number | null, helped = false) => {
    setHeld(null)
    if (solved || given.includes(stone) || (cell !== null && given[cell] !== null) || filled.indexOf(stone) === (cell ?? -1)) return
    const next = put(filled, stone, cell)
    setFilled(next)
    setGlow([])
    if (isSolved(board, next)) {
      setSolved(true)
      return round.hit(L(`හැම පැත්තට ම ${target}!`, `${target} in every direction!`))
    }
    const more = done(next).length - done(filled).length
    if (more > 0) round.hit(L(`${target}ක් හරි! දැන් ${done(next).length}/${lines(size).length}`, `That makes ${target}! Now ${done(next).length} of ${lines(size).length}`), 1)
    else {
      play('place')
      if (!helped) round.say(isFull(next.map((_, i) => i), next) ? L(`ළඟයි! ${target} නැති පේළි බලලා ගල් දෙකක් මාරු කරන්න`, `Close! Look at the lines that are not ${target}, and swap two stones`) : L(`${target} හැදුණු තැන් රන් පාට වෙනවා`, `Lines that make ${target} turn gold`))
    }
  }
  const tapStone = (stone: number) => {
    if (solved) return
    const cell = filled.indexOf(stone)
    // A stone in the hand goes to the place of the one that is touched.
    if (held !== null && held !== stone && cell >= 0) return place(held, cell)
    if (given.includes(stone)) return round.say(L('මේ ගල පොතේ දීලා තියෙන එකක්. ඒක එතන ම තියෙනවා', 'This stone is given in the book. It stays there'))
    if (held === stone) return cell >= 0 ? place(stone, null) : setHeld(null)
    play('tap')
    setHeld(stone)
    round.say(L(`${stone} දාන්න ඕන කොටුව තෝරන්න`, `Choose a cell for ${stone}`))
  }
  const ask = () => {
    const hint = hintFor(board, filled, thought !== null)
    if (!hint) return
    if (hint.kind === 'think') {
      play('found')
      setThought(hint.cell)
      setGlow(hint.line.cells)
      return round.say(L(`${nameOf(hint.line)} බලන්න. ${hint.have} තියෙනවා. ${target} වෙන්න තව කීයක් ඕනද?`, `Look at ${nameOf(hint.line)}. The sum so far is ${hint.have}. How many more to make ${target}?`))
    }
    setThought(null)
    place(hint.stone, hint.cell, true)
    if (!isSolved(board, put(filled, hint.stone, hint.cell))) round.say(L(`${hint.stone} මෙතනට එනවා. ඉතුරු ටික ඔයා බලන්න`, `${hint.stone} goes here. Now you try the rest`))
  }
  const again = () => {
    play('whoosh')
    setFilled(given)
    setSolved(false)
    setThought(null)
    setGlow([])
    round.say(L('ගලක් කොටුවකට අදින්න', 'Drag a stone onto a cell'))
  }
  const title = puzzle === 1 ? L(`හැම පේළියක් ම ${target}`, `Every line makes ${target}`) : L(`එකතුව ${target} වෙන මැජික් කොටුව`, `The magic square of ${target}`)
  return (
    <Practical
      label={title} page={board.page} onExit={onExit}
      scene={<MagicScene key={`${practical}/${part}`} board={board} filled={filled} held={held} glow={glow} solved={solved} onStone={tapStone} onDrop={place} onCell={(cell) => { if (held !== null) place(held, cell) }} />}
    >
      {round.done ? (
        <Won puzzle={practical} title={L('මැජික් කොටුව හැදුවා!', 'You made the magic square!')} onExit={onExit} onNext={onNext}>
          {size === 3 && <p className="pairs">{lines(size).map((l) => <b key={l.kind + l.index}>{l.cells.map((c) => filled[c]).join(' + ')}</b>)}</p>}
          {size === 3 && <p>{L(`ගල් 3කින් ${target} හදන්න පුළුවන් විදි 8ක් ම කොටුවේ තියෙනවා.`, `All 8 ways to make ${target} with 3 stones are in the square.`)}</p>}
        </Won>
      ) : (
        <div className="quiz magic">
          <h2>{title}</h2>
          <p>{size === 4 ? L(`හැම පේළියක, තීරුවක, විකර්ණයක සහ එක පාට කොටු 4ක එකතුව ${target}යි`, `Every row, column and diagonal, and the 4 squares of each colour, add up to ${target}`) : L(`හැම පේළියක, තීරුවක සහ විකර්ණයක එකතුව ${target}යි`, `Rows, columns and diagonals add up to ${target}`)}</p>
          <Message round={round} />
          {solved ? <button className="main" onClick={round.finish}>{L('කැස්බෑවාට පෙන්නමු', 'Show the turtle')}</button> : (
            <div className="helpers"><button className="ask" onClick={ask}><i aria-hidden="true">🐢</i> {ASK}</button><button className="quiet" onClick={again}>{L('මුල ඉඳන්', 'Start again')}</button></div>
          )}
          {!solved && (
            <div className="keys">
              {board.stones.filter((s) => !given.includes(s)).map((s) => <button key={s} aria-pressed={held === s} onClick={() => tapStone(s)}>{s}</button>)}
              {held !== null && filled.map((n, i) => given[i] === null && <button key={`c${i}`} onClick={() => place(held, i)}>{L(`${Math.floor(i / size) + 1} පේළිය, ${(i % size) + 1} තීරුව${n ? ` (${n})` : ''}`, `Row ${Math.floor(i / size) + 1}, column ${(i % size) + 1}${n ? ` (${n})` : ''}`)}</button>)}
            </div>
          )}
        </div>
      )}
    </Practical>
  )
}
