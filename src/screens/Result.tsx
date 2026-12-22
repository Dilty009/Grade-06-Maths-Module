import { useEffect, useState } from 'react'
import { cheer } from '../fx/bus'
import { play } from '../lib/sound'
import { useApp } from '../store'
import { useWorld } from '../three/world'
import { Face, FACES, Stars } from './ui'

interface Props {
  title: string
  practical: string
  part: string
  stars: number
  nextLabel: string
  onNext?: () => void
  onExit(): void
}

/** The last step of every practical: night falls, the fireworks start, the stars land, and the child says how it felt. */
export default function Result({ title, practical, part, stars, nextLabel, onNext, onExit }: Props) {
  const record = useApp((s) => s.record)
  const [feeling, setFeeling] = useState(0)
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
      <p>මේක කරද්දී ඔයාට දැනුණේ කොහොමද?</p>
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
      <button className="quiet" onClick={onExit}>ලැයිස්තුවට</button>
    </div>
  )
}
