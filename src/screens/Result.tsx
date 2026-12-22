import { useState } from 'react'
import { useApp } from '../store'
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

/** The last step of every practical: stars, and how the child felt about it. */
export default function Result({ title, practical, part, stars, nextLabel, onNext, onExit }: Props) {
  const record = useApp((s) => s.record)
  const [feeling, setFeeling] = useState(0)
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
