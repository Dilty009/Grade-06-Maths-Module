import { L } from '../lang'
import { useEffect, useState } from 'react'
import { readTold, saveTold } from '../character'
import { cheer } from '../fx/bus'
import { play } from '../lib/sound'
import { useApp } from '../store'
import { starsOf } from '../turtle/shell'
import { useWorld } from '../three/world'
import { opened } from '../wardrobe'
import { Face, FACES, Stars } from './ui'

interface Props {
  title: string
  practical: string
  part: string
  stars: number
  nextLabel: string
  onNext?: () => void
  onExit(): void
  exitLabel?: string
}

/** The last step of every practical: night falls, the fireworks start, the stars land, and the child says how it felt. */
export default function Result({ title, practical, part, stars, nextLabel, onNext, onExit, exitLabel = L('List එකට', 'To the list') }: Props) {
  const record = useApp((s) => s.record)
  const [feeling, setFeeling] = useState(0)
  const user = useApp((s) => s.user)
  // The stars of this round are already counted.
  const total = useApp((s) => starsOf(s.progress))
  const [gifts] = useState(() => (user ? opened(readTold(user.id).told, total) : []))
  useEffect(() => {
    if (user) saveTold(user.id, { told: total })
  }, [user, total])
  useEffect(() => {
    useWorld.setState({ finale: stars })
    play('done')
    cheer(3)
    // In step with the `.stars.big` animation.
    const timers = Array.from({ length: stars }, (_, i) => setTimeout(() => play('star'), 900 + i * 420))
    return () => {
      timers.forEach(clearTimeout)
      useWorld.setState({ finale: null })
    }
  }, [stars])
  return (
    <div className="result">
      <h2>{title}</h2>
      <Stars count={stars} big />
      {gifts.length > 0 && <p className="gift"><i aria-hidden="true">🎁</i><span>{L(<>අලුත් තෑග්ගක්! <b>{gifts.length > 2 ? `ඇඳුම් සහ දේවල් ${gifts.length}ක්` : gifts.map((g) => g.name).join(', ')}</b> දැන් ඔයාගේ. Map එකේ "මගේ චරිතය" එකෙන් අඳින්න.</>, <>A new gift! <b>{gifts.length > 2 ? `${gifts.length} clothes and other things` : gifts.map((g) => g.name).join(', ')}</b> {gifts.length > 1 ? 'are' : 'is'} yours now. Put {gifts.length > 1 ? 'them' : 'it'} on in “My character” on the map.</>)}</span></p>}
      <p>{L('මේක කරද්දී ඔයාට දැනුණේ කොහොමද?', 'How did you feel when you were doing this?')}</p>
      <div className="faces">
        {FACES.map((label, i) => (
          <button
            key={label} aria-label={label} aria-pressed={feeling === i + 1}
            onClick={() => {
              play('tap')
              setFeeling(i + 1)
              void record({ practical, part, stars, feeling: i + 1 })
            }}
          ><Face level={i + 1} /></button>
        ))}
      </div>
      <p className="message">{feeling ? FACES[feeling - 1] : ' '}</p>
      {onNext && <button className="main" onClick={onNext}>{nextLabel}</button>}
      <button className={onNext ? 'quiet' : 'main'} onClick={onExit}>{exitLabel}</button>
    </div>
  )
}
