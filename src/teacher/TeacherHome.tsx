import { changeMedium, EN, L } from '../lang'
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { backend } from '../backend'
import { Logo, TAG } from '../brand/Logo'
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
const TABS = [['home', 'home', 'Home'], ['lessons', 'book', L('පාඩම්', 'Lessons')], ['children', 'people', L('ළමයි', 'Students')]] as const

export default function TeacherHome() {
  const leave = useApp((s) => s.leave)
  const [classes, setClasses] = useState<ClassRoom[] | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState('')
  /** New PINs are on the screen. They are shown only once, so nothing may load the page again. */
  const [pins, setPins] = useState(false)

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
      <div className="brand"><Logo /><span>{TAG}</span></div>
      <header className="classbar">
        <div className="classes" role="group" aria-label={L("පන්ති", 'Classes')}>
          {classes?.map((c) => <button key={c.id} aria-pressed={c.id === open} onClick={() => setOpen(c.id)}>{c.name}</button>)}
          {classes && <button className="add" aria-expanded={adding} onClick={() => setAdding(!adding)}>{L('+ පන්තියක්', '+ Class')}</button>}
        </div>
        {!pins && <button className="exit" lang={L('en', 'si')} aria-label={L('Change to English medium', 'සිංහල medium එකට මාරු වෙන්න')} onClick={() => changeMedium(EN ? 'si' : 'en')}>{L('EN', 'සිං')}</button>}
        <button className="exit" onClick={() => void leave()}>{L('Logout', 'Log out')}</button>
      </header>
      {backend.trial && <p className="sample">{L('මේක trial copy එකක්. මේ ළමයි සහ ලකුණු ඇත්ත ඒවා නෙවෙයි.', 'This is a trial copy. These students and results are not real.')}</p>}
      <p className="error" role="alert">{error}</p>
      {(adding || classes?.length === 0) && (
        <form className="card" onSubmit={create}>
          <label htmlFor="class-name">{L('අලුත් පන්තියේ නම', 'Name of the new class')}</label>
          <input id="class-name" name="class-name" maxLength={60} placeholder="6 B" required autoFocus />
          <button className="main">{L('පන්තිය හදන්න', 'Make the class')}</button>
        </form>
      )}
      {!classes && !error && <p className="waiting">{L('Loading…', 'Getting the classes')}</p>}
      {room && <ClassView key={room.id} room={room} onPins={setPins} />}
    </main>
  )
}

function ClassView({ room, onPins }: { room: ClassRoom; onPins(shown: boolean): void }) {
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
  useEffect(() => {
    onPins(logins.length > 0)
    return () => onPins(false)
  }, [logins, onPins])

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
      <nav className="places" aria-label={L("පිටු", 'Pages')}>
        {TABS.map(([id, icon, name]) => <button key={id} aria-current={id === tab ? 'page' : undefined} onClick={() => show(id)}><Icon name={icon} />{name}</button>)}
      </nav>
      <p className="error" role="alert">{error}</p>
      {logins.length > 0 && (
        <section className="card pins" aria-label={L("අලුත් PIN", 'New PINs')}>
          <h2>{L('අලුත් PIN', 'New PINs')}</h2>
          <p>{L('මේවා දැන් ලියාගන්න. වැහුවාම ආයේ පෙන්නන්නේ නැහැ.', 'Write these down now. They are not shown again after you close this.')}</p>
          <ul>{logins.map((l) => <li key={l.number}><span>{l.number}. {l.name}</span><b>{l.pin}</b></li>)}</ul>
          <button className="main" onClick={() => setLogins([])}>{L('ලියාගත්තා', 'I have written them down')}</button>
        </section>
      )}
      {!data ? !error && <p className="waiting">{L('Loading…', 'Getting the results')}</p>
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
