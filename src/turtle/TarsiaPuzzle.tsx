import { useState } from 'react'
import { L } from '../lang'
import { play } from '../lib/sound'
import Practical from '../practicals/Practical'
import { Message } from '../practicals/round'
import { bondAt, FIGURES, hintFor, isSum, isWhole, lay, shown, startOf, stateOf, turnTo, valueOf, type Laid } from './tarsia'
import TarsiaScene from './TarsiaScene'
import { ASK, useKept, usePuzzle, type PuzzleProps } from './usePuzzle'
import Won from './Won'

const START = L('ත්‍රිකෝණයක් අදින්න. එය කරකැවීමට ඔබන්න', 'Drag a triangle. Tap it to turn it')

/** Laying triangles so that every subtraction meets its answer. */
export default function TarsiaPuzzle({ part, onExit, onNext }: PuzzleProps) {
  const figure = FIGURES.find((f) => f.id === part)!
  const { pieces, slots, joints, first, name } = figure
  const [laid, setLaid] = useKept<Laid>(`turtle-4.${part}`, startOf(figure))
  /** The triangle that was touched last. It is shown large beside the words. */
  const [held, setHeld] = useState<number | null>(null)
  const [thought, setThought] = useState(false)
  const [glow, setGlow] = useState<number | null>(null)
  const [solved, setSolved] = useState(() => isWhole(figure, laid))
  const round = usePuzzle('turtle-4', part, START)

  const change = (next: Laid, helped = false) => {
    setLaid(next)
    setGlow(null)
    setThought(false)
    const count = (l: Laid, state: string) => joints.filter((j) => stateOf(figure, l, j) === state)
    const right = count(next, 'right')
    if (right.length === joints.length) {
      setSolved(true)
      setHeld(null)
      return round.hit(L('සෑම පාදයක් ම ගැළපේ!', 'Every side fits!'))
    }
    const fresh = right.find((j) => stateOf(figure, laid, j) !== 'right' || j.slots.some((s) => next.at[s] !== laid.at[s]))
    if (fresh && right.length > count(laid, 'right').length) return round.hit(L(`${bondAt(figure, next, fresh)} නිවැරදියි! දැන් ${right.length}/${joints.length}`, `${bondAt(figure, next, fresh)} fits! Now ${right.length} of ${joints.length}`), 1)
    play('place')
    if (!helped) round.say(count(next, 'wrong').length ? L('රතු පාදය නොගැළපේ. ත්‍රිකෝණය ඔබා කරකවන්න, නැතහොත් වෙනත් ත්‍රිකෝණයක් බලන්න', 'The red side does not fit. Tap to turn it, or try another') : START)
  }
  const place = (piece: number, slot: number | null) => {
    if (solved || piece === first || slot === first) return
    setHeld(piece)
    if (laid.at.indexOf(piece) !== (slot ?? -1)) change(lay(figure, laid, piece, slot))
  }
  const turn = (piece: number) => {
    if (solved) return
    setHeld(piece)
    if (piece === first) return round.say(L('අප ආරම්භ කරන්නේ මෙම ත්‍රිකෝණයෙනි. එය ගෙන යා නොහැකි ය', 'We start from this one. It stays there'))
    change(turnTo(laid, piece, laid.turns[piece] + 1))
  }
  const ask = () => {
    const hint = hintFor(figure, laid, thought)
    if (!hint) return
    if (hint.kind === 'place') {
      setHeld(hint.slot)
      return change(turnTo(lay(figure, laid, hint.slot, hint.slot), hint.slot, 0), true)
    }
    play('found')
    setThought(true)
    setGlow(hint.slot)
    if (hint.kind === 'turn') return round.say(L('මෙම ත්‍රිකෝණය නිවැරදි ස්ථානයේ ඇත. එය ඔබා කරකවන්න', 'This triangle is in the right place. Tap to turn it'))
    round.say(isSum(hint.side) ? L(`${shown(hint.side)} කීය ද? එම පිළිතුර ඇති ත්‍රිකෝණය සොයන්න`, `What is ${shown(hint.side)}? Find the triangle with that answer`)
      : L(`පිළිතුර ${valueOf(hint.side)} වන අඩු කිරීම සොයන්න`, `Find the subtraction with the answer ${valueOf(hint.side)}`))
  }
  const again = () => {
    play('whoosh')
    setLaid(startOf(figure))
    setSolved(false)
    setHeld(null)
    setGlow(null)
    setThought(false)
    round.say(START)
  }
  const sides = (piece: number) => pieces[piece].filter(Boolean).map(shown)
  return (
    <Practical label={name} page="14" onExit={onExit} scene={<TarsiaScene key={part} figure={figure} laid={laid} held={held} glow={glow} solved={solved} onTurn={turn} onDrop={place} />}>
      {round.done ? (
        <Won puzzle="turtle-4" title={L(`${name} සාදා ඇත!`, `You made it: ${name.toLowerCase()}!`)} onExit={onExit} onNext={onNext}>
          <p>{L('මෙවැනි ප්‍රහේලිකාවක් ටාසියා ප්‍රහේලිකාවක් ලෙස හැඳින්වේ. ඔබ සොයා ගත් අඩු කිරීමේ බන්ධන:', 'This is called a Tarsia puzzle. The subtraction bonds you found:')}</p>
          <p className="pairs bonds">{joints.map((j) => <b key={j.slots.join()}>{bondAt(figure, laid, j)}</b>)}</p>
        </Won>
      ) : (
        <div className="quiz magic">
          <h2>{name}</h2>
          {held === null ? <p className="intro">{L('අඩු කිරීම සහ එහි පිළිතුර එක ළඟ සිටින සේ ත්‍රිකෝණ තබන්න', 'Lay each answer beside its subtraction')}</p>
            : <p className="pairs inhand">{sides(held).map((s) => <b key={s}>{s}</b>)}</p>}
          <Message round={round} />
          {solved ? <button className="main" onClick={round.finish}>{L('කැස්බෑවාට පෙන්වමු', 'Show the turtle')}</button> : (
            <div className="helpers"><button className="ask" onClick={ask}><i aria-hidden="true">🐢</i> {ASK}</button><button className="quiet" onClick={again}>{L('මුල සිට', 'Start again')}</button></div>
          )}
          {!solved && (
            <div className="keys">
              {pieces.map((_, i) => i !== first && (laid.at.includes(i) || laid.hand.includes(i)) && <button key={i} aria-pressed={held === i} onClick={() => setHeld(i)}>{sides(i).join(', ')}</button>)}
              {held !== null && held !== first && <button onClick={() => turn(held)}>{L('කරකවන්න', 'Turn')}</button>}
              {held !== null && held !== first && slots.map((_, i) => i !== first && <button key={`s${i}`} onClick={() => place(held, i)}>{L(`${i + 1} වන ස්ථානය`, `Place ${i + 1}`)}</button>)}
            </div>
          )}
        </div>
      )}
    </Practical>
  )
}
