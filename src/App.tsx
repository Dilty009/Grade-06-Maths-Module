import { L, suitTeacher } from './lang'
import { useEffect, useState } from 'react'
import { backend } from './backend'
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
import StudentHome from './screens/StudentHome'
import TeacherHome from './teacher/TeacherHome'
import Wardrobe from './screens/Wardrobe'
import { useApp } from './store'
import Universe from './three/Universe'
import { COUNTRIES } from './countries'
import Final from './practicals/final/Final'
import { ATLAS, useWorld } from './three/world'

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
  const character = useCharacter((s) => s.character)
  const [playing, setPlaying] = useState<string | null>(null)
  const [dressing, setDressing] = useState(false)
  const [renewing, setRenewing] = useState(backend.arrival === 'recovery')
  const teacher = user?.role === 'teacher'
  useEffect(() => void start(), [start])
  useEffect(() => {
    if (user) return
    setPlaying(null)
    setDressing(false)
    useWorld.setState(ATLAS)
  }, [user])
  useEffect(() => {
    if (ready && (!user || teacher) && suitTeacher(!!teacher)) return
    // The teacher's tables cover the island, so stop drawing it.
    if (teacher) useWorld.setState({ shot: null })
  }, [ready, user, teacher])

  if (!ready) return <p className="loading">{L('ලෑස්ති වෙනවා', 'Getting ready')}</p>
  if (!user) return <Login />
  if (user.role === 'teacher') return renewing ? <NewPassword onDone={() => setRenewing(false)} /> : <TeacherHome />
  if (!character) return <ChooseCharacter key={user.id} user={user} onDone={() => setDressing(true)} />
  if (dressing) return <Wardrobe user={user} onExit={() => setDressing(false)} />
  if (playing) {
    const last = COUNTRIES.find((c) => c.final === playing)
    if (last) return <Final country={last} onExit={() => travel(() => setPlaying(null))} />
    const Page = PAGES[playing]
    return <Page title={LESSONS.find((l) => l.id === playing)!.title} onExit={() => travel(() => setPlaying(null))} />
  }
  return <StudentHome user={user} onOpen={(lesson) => { useWorld.setState({ island: lesson }); travel(() => setPlaying(lesson), true) }} onCharacter={() => setDressing(true)} />
}
