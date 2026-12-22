import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { backend } from '../backend'
import type { ClassRoom, NewLogin, Opening, Student } from '../backend/types'
import { messageFor } from '../screens/Login'
import { useApp } from '../store'
import Child from './Child'
import Children from './Children'
import LessonView from './LessonView'
import Overview from './Overview'
import { about, type Results } from './summary'
import { Icon } from './parts'

type Tab = 'home' | 'lessons' | 'children'
const TABS = [['home', 'home', 'මුල් පිටුව'], ['lessons', 'book', 'පාඩම්'], ['children', 'people', 'ළමයි']] as const

export default function TeacherHome() {
  const leave = useApp((s) => s.leave)
  const [classes, setClasses] = useState<ClassRoom[] | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    backend.classes().then((list) => {
      setClasses(list)
      setOpen(list[0]?.id ?? null)
    }, (e) => setError(messageFor(e)))
  }, [])

  const create = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const name = String(new FormData(e.currentTarget).get('class-name')).trim()
    if (!name) return
    try {
      const room = await backend.createClass(name)
      setClasses(await backend.classes())
      setOpen(room.id)
      setAdding(false)
      setError('')
    } catch (e) {
      setError(messageFor(e))
    }
  }

  const room = classes?.find((c) => c.id === open)
  return (
    <main className="page teacher">
      <header className="classbar">
        <div className="classes" role="group" aria-label="පන්ති">
          {classes?.map((c) => <button key={c.id} aria-pressed={c.id === open} onClick={() => setOpen(c.id)}>{c.name}</button>)}
          {classes && <button className="add" aria-expanded={adding} onClick={() => setAdding(!adding)}>+ පන්තියක්</button>}
        </div>
        <button className="exit" onClick={() => void leave()}>ඉවත් වෙන්න</button>
      </header>
      {backend.trial && <p className="sample">අත්හදා බලන පිටපතක්. මේ ළමයි සහ ලකුණු ඇත්ත ඒවා නෙවෙයි.</p>}
      <p className="error" role="alert">{error}</p>
      {(adding || classes?.length === 0) && (
        <form className="card" onSubmit={create}>
          <label htmlFor="class-name">අලුත් පන්තියේ නම</label>
          <input id="class-name" name="class-name" maxLength={60} placeholder="6 B" required autoFocus />
          <button className="main">පන්තිය හදන්න</button>
        </form>
      )}
      {!classes && !error && <p className="waiting">පන්ති ගේනවා</p>}
      {room && <ClassView key={room.id} room={room} />}
    </main>
  )
}

function ClassView({ room }: { room: ClassRoom }) {
  const [data, setData] = useState<{ students: Student[]; results: Results; openings: Opening[]; at: Date } | null>(null)
  const [logins, setLogins] = useState<NewLogin[]>([])
  const [tab, setTab] = useState<Tab>('home')
  const [lesson, setLesson] = useState<string | null>(null)
  const [child, setChild] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    const [students, results, openings] = await Promise.all([backend.students(room.id), backend.classProgress(room.id), backend.openings(room.id)])
    setData({ students, results, openings, at: new Date() })
  }, [room.id])
  useEffect(() => {
    const look = () => {
      if (!document.hidden) refresh().then(() => setError(''), (e) => setError(messageFor(e)))
    }
    look()
    // Coming back to the page shows what the children did in the meantime.
    document.addEventListener('visibilitychange', look)
    return () => document.removeEventListener('visibilitychange', look)
  }, [refresh])
  useEffect(() => { scrollTo(0, 0) }, [tab, lesson, child])

  const run = async (work: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await work()
      await refresh()
    } catch (e) {
      setError(messageFor(e))
    }
    setBusy(false)
  }
  const children = useMemo(() => data?.students.map((s) => about(s, data.results, data.at)) ?? [], [data])
  const chosen = children.find((c) => c.student.id === child)

  const onOpening = (opening: Opening, open: boolean) => void run(() => backend.setOpening(room.id, opening, open))
  const show = (to: Tab) => {
    setTab(to)
    setLesson(null)
    setChild(null)
  }
  return (
    <>
      <nav className="places" aria-label="පිටු">
        {TABS.map(([id, icon, name]) => <button key={id} aria-current={id === tab ? 'page' : undefined} onClick={() => show(id)}><Icon name={icon} />{name}</button>)}
      </nav>
      <p className="error" role="alert">{error}</p>
      {logins.length > 0 && (
        <section className="card pins" aria-label="අලුත් PIN">
          <h2>අලුත් PIN</h2>
          <p>මේවා දැන් ලියාගන්න. වැහුවාම ආයේ පෙන්නන්නේ නැහැ.</p>
          <ul>{logins.map((l) => <li key={l.number}><span>{l.number}. {l.name}</span><b>{l.pin}</b></li>)}</ul>
          <button className="main" onClick={() => setLogins([])}>ලියාගත්තා</button>
        </section>
      )}
      {!data ? !error && <p className="waiting">ලකුණු ගේනවා</p>
        : chosen ? (
          <Child
            child={chosen} progress={data.results[chosen.student.id] ?? []} openings={data.openings} onOpening={onOpening} busy={busy} onBack={() => setChild(null)}
            onPin={() => run(async () => { setLogins([{ number: chosen.student.number, name: chosen.student.name, pin: await backend.resetPin(chosen.student.id) }]); scrollTo(0, 0) })}
            onRemove={() => run(async () => { await backend.removeStudent(chosen.student.id); setChild(null) })}
          />
        )
        : lesson ? <LessonView lesson={lesson} children={children} onBack={() => setLesson(null)} onChild={setChild} />
        : tab === 'children' ? (
          <Children
            room={room} children={children} busy={busy} onChild={setChild}
            onAdd={(names) => run(async () => { setLogins(await backend.addStudents(room.id, names)); scrollTo(0, 0) })}
          />
        )
        : <Overview only={tab === 'lessons' ? 'lessons' : undefined} room={room} children={children} results={data.results} openings={data.openings} busy={busy} onOpening={onOpening} onLesson={setLesson} onChild={setChild} onAdd={() => show('children')} />}
    </>
  )
}
