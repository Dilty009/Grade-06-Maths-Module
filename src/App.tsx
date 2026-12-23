import { useEffect, useMemo, useState } from 'react'
import { backend } from './backend'
import { afterWelcome, endWelcome, glideToLogin, isShort, leaveWelcome } from './brand/welcome'
import { useCharacter } from './character'
import Clouds from './fx/Clouds'
import Party from './fx/Party'
import { travel } from './fx/travel'
import { LESSONS } from './practicals/catalog'
import NumberLine from './practicals/number-line/NumberLine'
import Angles from './practicals/angles/Angles'
import NumberTypes from './practicals/number-types/NumberTypes'
import Factors from './practicals/factors/Factors'
import Rounding from './practicals/rounding/Rounding'
import Time from './practicals/time/Time'
import Operations from './practicals/operations/Operations'
import PlaceValue from './practicals/place-value/PlaceValue'
import ChooseCharacter from './screens/ChooseCharacter'
import Login from './screens/Login'
import NewPassword from './screens/NewPassword'
import Planets from './screens/Planets'
import StudentHome from './screens/StudentHome'
import TeacherHome from './teacher/TeacherHome'
import Wardrobe from './screens/Wardrobe'
import { useApp } from './store'
import Hole from './three/Hole'
import Universe from './three/Universe'
import { COUNTRIES } from './countries'
import { GRAND } from './grand'
import Final, { GrandFinal } from './practicals/final/Final'
import Celebration from './screens/Celebration'
import TurtleHome from './turtle/TurtleHome'
import { ATLAS, useWorld } from './three/world'
import { WaysOut, type Ways } from './way'

const PAGES: Record<string, typeof PlaceValue> = { 'place-value': PlaceValue, operations: Operations, 'number-line': NumberLine, angles: Angles, time: Time, estimation: Rounding, factors: Factors, 'number-types': NumberTypes }

export default function App() {
  return (
    <>
      <Universe />
      <Screen />
      <Party />
      <Clouds />
    </>
  )
}

function Screen() {
  const { user, ready, start } = useApp()
  const { character, looking } = useCharacter()
  const [playing, setPlaying] = useState<string | null>(null)
  /** The country to come back to from the turtle. Null is the map of the world. */
  const [before, setBefore] = useState<number | null>(null)
  const planet = useWorld((s) => s.planet)
  /** In the fitting room, right after the choice of the character or later. */
  const [dressing, setDressing] = useState<'first' | 'later' | false>(false)
  const [renewing, setRenewing] = useState(backend.arrival === 'recovery')
  const [welcomed, setWelcomed] = useState(false)
  const ways = useMemo((): Ways => ({
    toMap: (country, island) => travel(() => {
      useWorld.setState((s) => ({ country, island: island ?? s.island, planet: s.planet ?? 0 }))
      setPlaying(null)
      setDressing(false)
    }),
    toIsle: (id, country) => travel(() => {
      useWorld.setState((s) => ({ country, island: id, planet: s.planet ?? 0 }))
      setPlaying(id)
      setDressing(false)
    }),
  }), [])
  const teacher = user?.role === 'teacher'
  useEffect(() => void start(), [start])
  useEffect(() => {
    if (!ready || welcomed) return
    const enter = () => {
      endWelcome()
      setWelcomed(true)
    }
    return afterWelcome(() => {
      if (isShort()) return enter()
      if (!useApp.getState().user) {
        // The login takes over the ship where the welcome leaves it.
        setWelcomed(true)
        return glideToLogin()
      }
      leaveWelcome()
      travel(enter)
    })
  }, [ready, welcomed])
  useEffect(() => {
    if (user) return
    setPlaying(null)
    setDressing(false)
    useWorld.setState(ATLAS)
  }, [user])
  useEffect(() => {
    // The teacher's tables cover the island, so stop drawing it.
    if (teacher) useWorld.setState({ shot: null })
  }, [teacher])

  // Behind the welcome the world is already being drawn, so that it is there when the clouds open.
  if (!ready || !welcomed) return <main className="login"><Hole shot="login" /></main>
  if (!user) return <Login />
  if (user.role === 'teacher') return renewing ? <NewPassword onDone={() => setRenewing(false)} /> : <TeacherHome />
  if (!character && looking) return <main className="login"><Hole shot="login" /></main>
  if (!character) return <ChooseCharacter key={user.id} user={user} onDone={() => setDressing('first')} />
  if (dressing) {
    const back = () => travel(() => {
      setDressing(false)
      // To the choice between girl and boy.
      if (dressing === 'first') useCharacter.setState({ character: null })
    })
    return <WaysOut value={ways}><Wardrobe user={user} onBack={back} onPlanets={() => travel(() => setDressing(false))} /></WaysOut>
  }
  // The camera flies from the map to the shell of the turtle without clouds.
  if (playing === 'turtle') return <TurtleHome user={user} onExit={() => { useWorld.setState({ country: before }); setPlaying(null) }} />
  if (playing === GRAND) return <GrandFinal onExit={() => travel(() => setPlaying(null))} onWon={() => travel(() => setPlaying('gala'))} />
  if (playing === 'gala') return <Celebration user={user} onExit={(on) => travel(() => { if (on) useWorld.setState({ planet: null }); setPlaying(null) })} />
  if (playing) {
    const last = COUNTRIES.find((c) => c.final === playing)
    if (last) return <Final country={last} onExit={() => travel(() => setPlaying(null))} />
    const Page = PAGES[playing]
    return <WaysOut value={ways}><Page key={playing} title={LESSONS.find((l) => l.id === playing)!.title} onExit={() => travel(() => setPlaying(null))} /></WaysOut>
  }
  if (planet === null) return <Planets user={user} onCharacter={() => travel(() => setDressing('later'))} />
  return <StudentHome user={user} onOpen={(lesson) => { if (lesson !== GRAND) useWorld.setState({ island: lesson }); travel(() => setPlaying(lesson), lesson !== GRAND) }} onCelebrate={() => travel(() => setPlaying('gala'))} onTurtle={(from) => { setBefore(from); setPlaying('turtle') }} onCharacter={() => travel(() => setDressing('later'))} />
}
