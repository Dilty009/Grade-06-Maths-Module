import { useEffect, useState } from 'react'
import PlaceValue from './practicals/place-value/PlaceValue'
import Login from './screens/Login'
import StudentHome from './screens/StudentHome'
import TeacherHome from './screens/TeacherHome'
import { useApp } from './store'

export default function App() {
  const { user, ready, start } = useApp()
  const [playing, setPlaying] = useState(false)
  useEffect(() => void start(), [start])
  useEffect(() => {
    if (!user) setPlaying(false)
  }, [user])

  if (!ready) return <p className="loading">ලෑස්ති වෙනවා</p>
  if (!user) return <Login />
  if (user.role === 'teacher') return <TeacherHome />
  if (playing) return <PlaceValue onExit={() => setPlaying(false)} />
  return <StudentHome user={user} onOpen={() => setPlaying(true)} />
}
