import { useEffect, useState } from 'react'
import { backend } from '../backend'
import type { StudentUser } from '../backend/types'
import { saveCharacter, useCharacter } from '../character'
import { cheer } from '../fx/bus'
import { travel } from '../fx/travel'
import { readJourney, saveJourney } from '../journey'
import { L } from '../lang'
import { still } from '../lib/motion'
import { feel, play } from '../lib/sound'
import { LESSONS } from '../practicals/catalog'
import { become, finishLessons, played } from '../screens/rehearse'
import { useApp } from '../store'
import Hole from '../three/Hole'
import { useWorld } from '../three/world'
import { treasureIn, wear } from '../wardrobe'
import FindPuzzle from './FindPuzzle'
import { GIFTS_PART, PRIMES_PART } from './divide'
import GiftsPuzzle from './GiftsPuzzle'
import HuntPuzzle from './HuntPuzzle'
import LanesPuzzle from './LanesPuzzle'
import MagicPuzzle from './MagicPuzzle'
import MazePuzzle from './MazePuzzle'
import PalindromePuzzle from './PalindromePuzzle'
import PrimesPuzzle from './PrimesPuzzle'
import Reward from './Reward'
import SecretPuzzle from './SecretPuzzle'
import SticksPuzzle from './SticksPuzzle'
import TarsiaPuzzle from './TarsiaPuzzle'
import ZeroPuzzle from './ZeroPuzzle'
import { giftId, giftsWon, isGolden, LAYOUT, PUZZLES, shellOf, TITLE } from './shell'

/** Stands for the number of the last secret, which has no cell. */
const SECRET = 10
interface Playing { puzzle: number; part: string }

function Page({ playing, onExit, onNext }: { playing: Playing; onExit(): void; onNext?: () => void }) {
  const { puzzle, part } = playing
  const props = { part, onExit, onNext }
  if (puzzle === SECRET) return <SecretPuzzle {...props} />
  if (puzzle === 9) return part === GIFTS_PART ? <GiftsPuzzle {...props} /> : part === PRIMES_PART ? <PrimesPuzzle {...props} /> : <HuntPuzzle key={part} {...props} />
  if (puzzle === 8) return <LanesPuzzle key={part} {...props} />
  if (puzzle === 7) return <SticksPuzzle key={part} {...props} />
  if (puzzle === 6) return <MazePuzzle key={part} {...props} />
  if (puzzle === 5) return <ZeroPuzzle key={part} {...props} />
  if (puzzle === 4) return <TarsiaPuzzle key={part} {...props} />
  if (puzzle === 3) return <PalindromePuzzle key={part} {...props} />
  if (puzzle === 2 && part === '1') return <FindPuzzle key={part} {...props} />
  return <MagicPuzzle key={`${puzzle}/${part}`} puzzle={puzzle} {...props} />
}

/** The shell of the turtle from close by. Its nine cells are 3D; the card below tells about the chosen one. */
export default function TurtleHome({ user, onExit }: { user: StudentUser; onExit(): void }) {
  const { progress, openings } = useApp()
  const mine = useCharacter((s) => s.character)
  const chosen = useWorld((s) => s.shell.chosen)
  const [playing, setPlaying] = useState<Playing | null>(null)
  /** Counts celebrations, so that the next one is looked for. */
  const [seen, setSeen] = useState(0)
  /** The turtle gives its last gift. */
  const [reward, setReward] = useState(false)
  /** All puzzles in a list, to play them again when everything is done. */
  const [listed, setListed] = useState(false)
  const [gift, setGift] = useState<string | null>(null)
  const shell = shellOf(progress, openings)
  const golden = isGolden(progress), full = shell.lit.length === PUZZLES.length
  const cell = shell.cells.find((c) => c.puzzle.number === chosen) ?? shell.cells.find((c) => c.open && !c.lit) ?? shell.cells[0]
  const lit = shell.lit.join()
  const open = shell.cells.filter((c) => c.open).map((c) => c.puzzle.number).join()

  // First what lit up since the last visit, then the gift that belongs to it.
  useEffect(() => {
    if (playing || reward) return
    const told = readJourney(user.id)
    const show = (cells: number[]) => useWorld.setState((s) => ({ shell: { ...s.shell, lit: cells, open: open.split(',').map(Number) } }))
    const now = lit ? lit.split(',').map(Number) : []
    const old = now.filter((n) => told.cells.includes(n))
    show(old)
    const fresh = now.find((n) => !told.cells.includes(n))
    if (fresh) {
      useWorld.setState((s) => ({ shell: { ...s.shell, chosen: fresh } }))
      // Time for the clouds to part.
      const timer = setTimeout(() => {
        show([...old, fresh])
        play('boom')
        feel('unlock')
        cheer(3)
        saveJourney(user.id, { cells: [...told.cells, fresh] })
      }, still ? 0 : 1300)
      const after = setTimeout(() => setSeen((n) => n + 1), still ? 0 : 3400)
      return () => { clearTimeout(timer); clearTimeout(after) }
    }
    const prize = giftsWon(now.length, golden).find((id) => id !== giftId(9) && !told.chests.includes(id))
    if (!prize && golden && !told.golden) return setReward(true)
    if (prize) {
      play('done')
      cheer(2)
      setGift(prize)
      useWorld.setState((s) => ({ shell: { ...s.shell, gift: prize === giftId(3) } }))
    }
  }, [lit, open, golden, playing, reward, seen, user.id])
  useEffect(() => () => useWorld.setState((s) => ({ dusk: null, shell: { ...s.shell, chosen: null, gift: false } })), [])

  // A cell that is touched on the shell itself closes the list too.
  useEffect(() => setListed(false), [chosen])

  if (playing) {
    const parts = PUZZLES[playing.puzzle - 1]?.parts ?? []
    const next = parts[parts.findIndex((p) => p.id === playing.part) + 1]
    return <Page playing={playing} onExit={() => travel(() => setPlaying(null))} onNext={next && (() => setPlaying({ ...playing, part: next.id }))} />
  }
  if (reward) return <Reward user={user} onExit={() => setReward(false)} />
  const { puzzle, done } = cell
  const treasure = gift ? treasureIn(gift) : null
  const keep = (now: boolean) => {
    play(now ? 'found' : 'tap')
    if (now && mine) saveCharacter(user.id, wear(mine, treasure!.slot, treasure!.item.id))
    saveJourney(user.id, { chests: [...readJourney(user.id).chests, gift!] })
    useWorld.setState((s) => ({ shell: { ...s.shell, gift: false } }))
    setGift(null)
  }
  const openSecret = () => {
    play('boom')
    travel(() => setPlaying({ puzzle: SECRET, part: '1' }))
  }
  const pick = (part: string) => {
    play('tap')
    useWorld.setState((s) => ({ shell: { ...s.shell, chosen: puzzle.number } }))
    travel(() => setPlaying({ puzzle: puzzle.number, part }))
  }
  // After a cell is lit: the next puzzle, or back to the islands that open more of them.
  const following = cell.lit && !full ? shell.cells.find((c) => c.open && !c.lit) : undefined
  const suggested = puzzle.parts.find((p) => !done.includes(p.id))?.id
  return (
    <main className="practical shell">
      <Hole shot="shell">
        <button className="back over" onClick={() => { play('whoosh'); onExit() }}>{L('Map එක වෙත', 'To the map')}</button>
        <p className="bookpage">🐢 {shell.lit.length}/9</p>
      </Hole>
      <section className="panel" aria-label={TITLE}>
        {treasure ? (
          <div className="result" role="status">
            <h2>{treasure.item.name}!</h2>
            <p>{gift === giftId(3) ? L('පිටේ කොටු 3ක් දැල්වූ නිසා, මෙම කුඩා කැස්බෑවා දැන් ඔබේ මිතුරෙකි.', 'You lit up 3 cells, so this baby turtle is your friend now.')  : L('පිටේ කොටු 6ක් දැල්වූ නිසා, මෙම බෑගය දැන් ඔබට හිමි ය.', 'You lit up 6 cells, so this bag is yours now.')}</p>
            <button className="main" onClick={() => keep(true)}>{L('දැන් ම රැගෙන යමු', 'Take it along now')}</button>
            <button className="quiet" onClick={() => keep(false)}>{L('පසුව', 'Later')}</button>
          </div>
        ) : golden && listed ? (
          <div className="again">
            <h1>{L('නැවත කරන්නේ කුමක් ද?', 'Which one shall we play again?')}</h1>
            <div>
              {PUZZLES.map((p) => <button key={p.id} onClick={() => { play('tap'); useWorld.setState((s) => ({ shell: { ...s.shell, chosen: p.number } })); setListed(false) }}><i aria-hidden="true">{p.number}</i>{p.title}</button>)}
              <button onClick={openSecret}><i aria-hidden="true">★</i>{L('රහස් සංඛ්‍යාව', 'The secret number')}</button>
            </div>
          </div>
        ) : (
          <div className={`cell ${cell.lit ? 'lit' : ''}`} key={puzzle.id}>
            <h1><i aria-hidden="true">{puzzle.number}</i>{puzzle.title}</h1>
            {cell.open ? (
              <>
                <p>{puzzle.about}</p>
                <div className="levels names">
                  {puzzle.parts.map((p) => (
                    <button key={p.id} className={`level ${done.includes(p.id) ? 'won' : ''} ${p.id === suggested && !cell.lit ? 'next' : ''}`} onClick={() => pick(p.id)}><strong>{done.includes(p.id) && '✓ '}{p.label}</strong></button>
                  ))}
                </div>
                <p className="note">{cell.lit ? L('කොටුව දැල්වී ඇත! කැමති නම් ඉතිරි ඒවා ද කරන්න.', 'The cell is lit! Do the others too, if you like.') : L(`${puzzle.light}ක් කළ විට කොටුව දැල්වේ`, `Do ${puzzle.light} to light up the cell`)}</p>
              </>
            ) : <p className="message">{L(`"${LESSONS.find((l) => l.id === puzzle.needs)!.title}" දූපත නිම කළ විට මෙය open වේ`, `This opens when you finish the island “${LESSONS.find((l) => l.id === puzzle.needs)!.title}”`)}</p>}
          </div>
        )}
        {following && !treasure && <button className="main goon" onClick={() => { play('tap'); useWorld.setState((s) => ({ shell: { ...s.shell, chosen: following.puzzle.number } })) }}><span><strong>{L('මීළඟ puzzle එකට යමු', 'To the next puzzle')}</strong><small>{following.puzzle.title}</small></span></button>}
        {cell.lit && !full && !following && !treasure && <button className="main goon" onClick={() => { play('whoosh'); onExit() }}><span><strong>{L('දූපත් ගවේෂණය කරමු', 'Explore the islands')}</strong><small>{L('තවත් දූපත් නිම කළ විට තවත් puzzles open වේ', 'More puzzles open when you finish more islands')}</small></span></button>}
        {full && !golden && !treasure && <button className="main secret" onClick={openSecret}>{L('රහස් සංඛ්‍යාව විවෘත විය!', 'The secret number is open!')}</button>}
        {golden && !listed && !treasure && <button className="main goon" onClick={() => { play('tap'); setListed(true) }}><span><strong>{L('කැස්බෑවාගේ puzzles නැවත කරමු', "Play the turtle's puzzles again")}</strong></span></button>}
        <div className="keys">
          {LAYOUT.map((n) => <button key={n} aria-pressed={n === puzzle.number} onClick={() => useWorld.setState((s) => ({ shell: { ...s.shell, chosen: n } }))}>{n}. {PUZZLES[n - 1].title}</button>)}
        </div>
        {backend.trial && !treasure && golden && <div className="rehearsal"><b>Test:</b><button onClick={() => { saveJourney(user.id, { golden: false, chests: readJourney(user.id).chests.filter((c) => c !== giftId(9)) }); travel(() => setReward(true)) }}>{L('තෑග්ග නැවත බලමු', 'The gift again')}</button></div>}
        {backend.trial && !treasure && !cell.open && (
          <div className="rehearsal"><b>Test:</b><button onClick={() => finishLessons(user.id, [puzzle.needs])}>{L('මෙය open කරන්න', 'Open this one')}</button></div>
        )}
        {backend.trial && !treasure && cell.open && !cell.lit && (
          <div className="rehearsal"><b>Test:</b><button onClick={() => become(user.id, [...progress, ...puzzle.parts.filter((p) => !done.includes(p.id)).slice(0, puzzle.light - done.length).map((p) => played(puzzle.id, p.id, 1))])}>{L('කොටුව දල්වන්න', 'Light up the cell')}</button></div>
        )}
      </section>
    </main>
  )
}
