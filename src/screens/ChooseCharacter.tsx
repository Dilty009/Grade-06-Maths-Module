import { useEffect, useRef, useState } from 'react'
import type { StudentUser } from '../backend/types'
import { saveCharacter, type Character } from '../character'
import { cheer } from '../fx/bus'
import { play } from '../lib/sound'
import Hole from '../three/Hole'
import { useWorld } from '../three/world'

const CHOICES: { body: Character['body']; label: string }[] = [
  { body: 'girl', label: 'ගැහැණු ළමයා' },
  { body: 'boy', label: 'පිරිමි ළමයා' },
]

/** Shown once, after the first login on a device. The child picks who they are in the game. */
export default function ChooseCharacter({ user, onDone }: { user: StudentUser; onDone(): void }) {
  const [chosen, setChosen] = useState<Character['body'] | null>(null)
  const timer = useRef(0)
  useEffect(() => () => {
    clearTimeout(timer.current)
    useWorld.setState({ chosen: null })
  }, [])
  const choose = (body: Character['body']) => {
    setChosen(body)
    useWorld.setState({ chosen: body })
    play('right')
    cheer(1)
    // Time to see the character jump for joy. Another tap in that time changes the choice.
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      onDone()
      saveCharacter(user.id, { body })
    }, 1500)
  }
  return (
    <main className="login">
      <Hole shot="choose" />
      <div className="sheet">
        <h1>{user.name}, ඔයා කවුද?</h1>
        <p className="lead">දූපතේ සෙල්ලම් කරන්න ඔයාගේ චරිතය තෝරගන්න. ඊට පස්සේ ඇඳුම්, කොණ්ඩේ ඔයා ම හදාගන්න.</p>
        <div className="choices">
          {CHOICES.map(({ body, label }) => <button key={body} aria-pressed={chosen === body} onClick={() => choose(body)}>{label}</button>)}
        </div>
      </div>
    </main>
  )
}
