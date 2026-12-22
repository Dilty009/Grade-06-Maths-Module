import { useEffect, useState } from 'react'
import Clouds from './fx/Clouds'
import Party from './fx/Party'
import { travel } from './fx/travel'
import PlaceValue from './practicals/place-value/PlaceValue'
import Login from './screens/Login'
import StudentHome from './screens/StudentHome'
import TeacherHome from './screens/TeacherHome'
import { useApp } from './store'
import Universe from './three/Universe'
import { useWorld } from './three/world'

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
  const [playing, setPlaying] = useState(false)
  const teacher = user?.role === 'teacher'
  useEffect(() => void start(), [start])
  useEffect(() => {
    if (!user) setPlaying(false)
  }, [user])
  useEffect(() => {
    // The teacher's tables cover the island, so stop drawing it.
    if (teacher) useWorld.setState({ shot: null })
  }, [teacher])

  if (!ready) return <p className="loading">ලෑස්ති වෙනවා</p>
  if (!user) return <Login />
  if (user.role === 'teacher') return <TeacherHome />
  if (playing) return <PlaceValue onExit={() => travel(() => setPlaying(false))} />
  return <StudentHome user={user} onOpen={() => travel(() => setPlaying(true), true)} />
}
