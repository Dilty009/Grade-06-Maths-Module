import { L } from '../lang'
import { useEffect, useRef, useState } from 'react'
import type { StudentUser } from '../backend/types'
import { saveCharacter, useCharacter, type Character } from '../character'
import { cheer } from '../fx/bus'
import { travel } from '../fx/travel'
import { play } from '../lib/sound'
import Hole from '../three/Hole'
import { useWorld } from '../three/world'

const CHOICES: { body: Character['body']; label: string }[] = [
  { body: 'girl', label: L('ගැහැණු ළමයා', 'Girl') },
  { body: 'boy', label: L('පිරිමි ළමයා', 'Boy') },
]

/** Shown once, after the first login of a child whose account has no figure yet. The child picks who they are in the game. */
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
    timer.current = window.setTimeout(() => travel(() => {
      // The figure from the account came after all.
      if (useCharacter.getState().character) return
      onDone()
      saveCharacter(user.id, { body })
    }), 1500)
  }
  return (
    <main className="login">
      <Hole shot="choose" />
      <div className="sheet">
        <h1>{L(<>{user.name}, ඔබ කවුරුන් ද?</>, <>{user.name}, who are you?</>)}</h1>
        <p className="lead">{L('ග්‍රහලෝක ගවේෂණය සඳහා ඔබේ චරිතය තෝරන්න. ඉන් පසු ඇඳුම් සහ කොණ්ඩය ඔබට ම තෝරා ගත හැකි ය.', 'Choose your character to explore the planets. Then you can choose the clothes and the hair yourself.')}</p>
        <div className="choices">
          {CHOICES.map(({ body, label }) => <button key={body} aria-pressed={chosen === body} onClick={() => choose(body)}>{label}</button>)}
        </div>
      </div>
    </main>
  )
}
