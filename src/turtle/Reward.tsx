import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { StudentUser } from '../backend/types'
import { saveCharacter, useCharacter } from '../character'
import { standings } from '../countries'
import { travel } from '../fx/travel'
import { readJourney, saveJourney } from '../journey'
import { L } from '../lang'
import { play } from '../lib/sound'
import Passport from '../screens/Passport'
import { useApp } from '../store'
import { award, GIVING } from '../three/award'
import Hole from '../three/Hole'
import { useWorld } from '../three/world'
import { wear } from '../wardrobe'
import { giftId, sealOf } from './shell'

/** Seen once, after the last secret: the shell of the turtle turns to gold, and the child gets one too, with a stamp in the passport. */
export default function Reward({ user, onExit }: { user: StudentUser; onExit(): void }) {
  const { progress, openings } = useApp()
  const [over, setOver] = useState(false)
  const [passport, setPassport] = useState(false)
  const kept = useRef(false)
  useLayoutEffect(() => {
    // Whoever has seen the golden shell before does not see it green again.
    const plain = !readJourney(user.id).chests.includes(giftId(9))
    useWorld.setState((s) => ({ dusk: 0.36, shell: { ...s.shell, plain, chosen: null, gift: false } }))
    return () => useWorld.setState((s) => ({ dusk: null, shell: { ...s.shell, plain: false } }))
  }, [user.id])
  useEffect(() => {
    const timer = setInterval(() => {
      if (!award.running) return
      setOver(award.time >= GIVING.end)
      if (award.time < GIVING.worn || kept.current) return
      // From here on it belongs to the child, even if the app is closed now.
      kept.current = true
      const { character } = useCharacter.getState()
      if (character) saveCharacter(user.id, wear(character, 'back', 'gold-shell'))
      const { chests } = readJourney(user.id)
      saveJourney(user.id, { golden: true, chests: chests.includes(giftId(9)) ? chests : [...chests, giftId(9)] })
    }, 120)
    return () => clearInterval(timer)
  }, [user.id])
  const skip = () => {
    play('tap')
    award.time = Math.max(award.time, GIVING.worn)
  }
  return (
    <main className="gala">
      <Hole shot="award">
        {!over && <button className="back skip" onClick={skip}>Skip</button>}
        <p className="keys" role="status">{L('කැස්බෑවාගේ කටුව රන් පාට වේ. ඉන් පසු කැස්බෑවා ඔබට ද රන් කටුවක් දෙයි.', 'The shell of the turtle turns to gold. Then the turtle gives you a golden shell too.')}</p>
      </Hole>
      {over && (
        <section className="champion golden">
          <h2>{L('රන් කටුව ඔබට!', 'A golden shell for you!')}</h2>
          <p>{L('ඔබ කැස්බෑවාගේ puzzles 9 ම විසඳා, රහස් සංඛ්‍යාව ද සොයා ගෙන ඇත. මෙය ඒ වෙනුවෙන් කැස්බෑවා ඔබට දෙන තෑග්ග යි.', 'You solved all 9 puzzles of the turtle and found its secret number. This is its gift to you.')}</p>
          <button className="main" onClick={() => { play('tap'); setPassport(true) }}>{L('Passport stamp එක ද ලබා ගනිමු', 'Get a stamp in the passport')}</button>
        </section>
      )}
      {passport && <Passport user={user} standing={standings(progress, openings)} seal={sealOf(progress, openings)} fresh="turtle" champion={false} onClose={() => travel(onExit)} />}
    </main>
  )
}
