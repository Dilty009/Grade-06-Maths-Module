import { L } from '../lang'
import { useContext, useEffect, useState } from 'react'
import { readTold, saveTold, useCharacter } from '../character'
import { cheer } from '../fx/bus'
import { countryOf } from '../countries'
import { readJourney } from '../journey'
import { play } from '../lib/sound'
import { ACTIVITIES, LESSONS } from '../practicals/catalog'
import { useApp } from '../store'
import { starsOf } from '../turtle/shell'
import { useWorld } from '../three/world'
import { opened } from '../wardrobe'
import { treasureWaits, WaysOut } from '../way'
import { ToTreasure } from './GoOn'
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
export default function Result({ title, practical, part, stars, nextLabel, onNext, onExit, exitLabel = L('List එක වෙත', 'To the list') }: Props) {
  const record = useApp((s) => s.record)
  const [feeling, setFeeling] = useState(0)
  const user = useApp((s) => s.user)
  // The stars of this round are already counted.
  const total = useApp((s) => starsOf(s.progress))
  const { toMap } = useContext(WaysOut)
  // The last level that was missing finishes the island, whichever it is.
  const lesson = ACTIVITIES.find((a) => a.id === practical)?.lesson
  const finished = useApp((s) => !!lesson && !!user && treasureWaits(lesson, s.progress, readJourney(user.id).chests))
  useEffect(() => {
    if (!finished) return
    // Another round of fireworks, after the stars.
    const timer = setTimeout(() => cheer(3), 2300)
    return () => clearTimeout(timer)
  }, [finished])
  const [gifts] = useState(() => (user ? opened(readTold(user.id).told, total, useCharacter.getState().character?.body ?? 'girl') : []))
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
      {finished ? (
        <div className="isledone" role="status">
          <h2>{L('දූපත නිම කර ඇත!', 'Island finished!')}</h2>
          <p>{L(`ඔබ "${LESSONS.find((l) => l.id === lesson)!.title}" දූපතේ සියලු ක්‍රියාකාරකම් සාර්ථක ව නිම කර ඇත.`, `You have finished all the activities on the island “${LESSONS.find((l) => l.id === lesson)!.title}”.`)}</p>
        </div>
      ) : <h2>{title}</h2>}
      <Stars count={stars} big />
      {gifts.length > 0 && <p className="gift"><i aria-hidden="true">🎁</i><span>{L(<>අලුත් තෑග්ගක්! <b>{gifts.length > 2 ? `ඇඳුම් සහ දේවල් ${gifts.length}ක්` : gifts.map((g) => g.name).join(', ')}</b> දැන් ඔබට හිමි ය. Map එකේ "මගේ චරිතය" තුළින් අන්දවන්න.</>, <>A new gift! <b>{gifts.length > 2 ? `${gifts.length} clothes and other things` : gifts.map((g) => g.name).join(', ')}</b> {gifts.length > 1 ? 'are' : 'is'} yours now. Put {gifts.length > 1 ? 'them' : 'it'} on in “My character” on the map.</>)}</span></p>}
      <p>{L('මෙම ක්‍රියාකාරකම කරන විට ඔබට දැනුණේ කෙසේ ද?', 'How did you feel when you were doing this?')}</p>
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
      {finished ? <ToTreasure onClick={() => toMap(countryOf(lesson!), lesson)} /> : (
        <>
          {onNext && <button className="main" onClick={onNext}>{nextLabel}</button>}
          <button className={onNext ? 'quiet' : 'main'} onClick={onExit}>{exitLabel}</button>
        </>
      )}
    </div>
  )
}
