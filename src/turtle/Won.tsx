import { useEffect, type ReactNode } from 'react'
import { cheer } from '../fx/bus'
import { L } from '../lang'
import { play } from '../lib/sound'
import { useApp } from '../store'
import { useWorld } from '../three/world'
import { PUZZLES, shellOf } from './shell'

/** The end of a puzzle: dusk falls and everyone is glad. There are no stars, only the cell on the shell. */
export default function Won({ puzzle, title, onExit, onNext, children }: { puzzle: string; title: string; onExit(): void; onNext?: () => void; children?: ReactNode }) {
  const progress = useApp((s) => s.progress)
  const { light, number } = PUZZLES.find((p) => p.id === puzzle)!
  const cell = shellOf(progress).cells[number - 1]
  useEffect(() => {
    useWorld.setState({ dusk: 0.7 })
    play('done')
    cheer(3)
    return () => useWorld.setState({ dusk: null })
  }, [])
  const left = light - cell.done.length
  return (
    <div className="result shellwon">
      <h2>{title}</h2>
      {children}
      <p className="cellmeter" aria-hidden="true">{Array.from({ length: light }, (_, i) => <i key={i} className={i < cell.done.length ? 'on' : ''} />)}</p>
      <p className="message">{cell.lit ? L('කැස්බෑවාගේ පිටේ කොටුව එළිය වුණා!', "The cell on the turtle's shell is lit!") : L(`පිටේ කොටුව එළිය වෙන්න තව ${left}යි`, `${left} more to light up the cell on the shell`)}</p>
      <button className="main" onClick={onExit}>{L('කැස්බෑවා ළඟට', 'To the turtle')}</button>
      {onNext && <button className="quiet" onClick={onNext}>{L('ඊළඟ එක', 'The next one')}</button>}
    </div>
  )
}
