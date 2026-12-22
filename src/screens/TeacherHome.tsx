import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { backend } from '../backend'
import type { ClassRoom, NewLogin, Progress, Student } from '../backend/types'
import { ACTIVITIES, LESSONS } from '../practicals/catalog'
import { useApp } from '../store'
import { messageFor } from './Login'
import { Face, FACES, Stars } from './ui'

export default function TeacherHome() {
  const leave = useApp((s) => s.leave)
  const [classes, setClasses] = useState<ClassRoom[] | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    backend.classes().then((list) => {
      setClasses(list)
      setOpen(list[0]?.id ?? null)
    }, (e) => setError(messageFor(e)))
  }, [])

  const create = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const name = String(new FormData(form).get('class-name')).trim()
    if (!name) return
    try {
      const room = await backend.createClass(name)
      setClasses(await backend.classes())
      setOpen(room.id)
      setError('')
      form.reset()
    } catch (e) {
      setError(messageFor(e))
    }
  }

  const room = classes?.find((c) => c.id === open)
  return (
    <main className="page">
      <header className="top">
        <span>ගුරුවරයා</span>
        <button onClick={() => void leave()}>ඉවත් වෙන්න</button>
      </header>
      <h1>මගේ පන්ති</h1>
      <p className="error" role="alert">{error}</p>
      <div className="tabs wide">
        {classes?.map((c) => <button key={c.id} aria-pressed={c.id === open} onClick={() => setOpen(c.id)}>{c.name}</button>)}
      </div>
      {room && <ClassView key={room.id} room={room} />}
      <form className="inline" onSubmit={create}>
        <label htmlFor="class-name">අලුත් පන්තියක්</label>
        <input id="class-name" name="class-name" maxLength={60} placeholder="6 B" required />
        <button className="quiet">එකතු කරන්න</button>
      </form>
    </main>
  )
}

function ClassView({ room }: { room: ClassRoom }) {
  const [students, setStudents] = useState<Student[]>([])
  const [progress, setProgress] = useState<Record<string, Progress[]>>({})
  const [logins, setLogins] = useState<NewLogin[]>([])
  const [activity, setActivity] = useState(ACTIVITIES[0])
  const [removing, setRemoving] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    const [list, results] = await Promise.all([backend.students(room.id), backend.classProgress(room.id)])
    setStudents(list)
    setProgress(results)
  }, [room.id])
  useEffect(() => {
    refresh().catch((e) => setError(messageFor(e)))
  }, [refresh])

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

  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const names = String(new FormData(form).get('names')).split('\n').map((n) => n.trim().slice(0, 60)).filter(Boolean)
    if (names.length) void run(async () => {
      setLogins(await backend.addStudents(room.id, names))
      form.reset()
    })
  }

  return (
    <section>
      <p className="code">පන්ති කේතය <b>{room.code}</b></p>
      <p className="error" role="alert">{error}</p>
      {logins.length > 0 && (
        <div className="pins">
          <h2>අලුත් PIN</h2>
          <p>මේවා දැන් ලියාගන්න. මේ පිටුවෙන් ගියාම ආයේ පෙන්නන්නේ නැහැ.</p>
          <ul>{logins.map((l) => <li key={l.number}>{l.number}. {l.name} <b>{l.pin}</b></li>)}</ul>
          <button className="quiet" onClick={() => setLogins([])}>ලියාගත්තා</button>
        </div>
      )}
      {LESSONS.filter((l) => l.open).map((lesson) => (
        <div key={lesson.id}>
          <h2>{lesson.title}</h2>
          <div className="tabs wide">
            {ACTIVITIES.filter((a) => a.lesson === lesson.id).map((a) => <button key={a.id} aria-pressed={a === activity} onClick={() => setActivity(a)}>{a.title}</button>)}
          </div>
        </div>
      ))}
      <div className="scroll">
        <table>
          <thead><tr><th>ළමයා</th>{activity.parts.map((p) => <th key={p.id}>{p.label}</th>)}<th>දැනුණු විදිය</th><th /></tr></thead>
          <tbody>
            {students.map((s) => {
              const rows = (progress[s.id] ?? []).filter((p) => p.practical === activity.id)
              const latest = rows.filter((p) => p.feeling).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0]
              return (
                <tr key={s.id}>
                  <th scope="row">{s.number}. {s.name}</th>
                  {activity.parts.map((part) => {
                    const row = rows.find((p) => p.part === part.id)
                    return <td key={part.id}>{row ? <Stars count={row.stars} /> : '–'}</td>
                  })}
                  <td>{latest ? <span className="felt"><Face level={latest.feeling} />{FACES[latest.feeling - 1]}</span> : '–'}</td>
                  <td className="actions">
                    {removing === s.id ? (
                      <>
                        <button disabled={busy} className="danger" onClick={() => run(async () => { await backend.removeStudent(s.id); setRemoving(null) })}>ලකුණුත් එක්ක මකන්න</button>
                        <button onClick={() => setRemoving(null)}>එපා</button>
                      </>
                    ) : (
                      <>
                        <button disabled={busy} onClick={() => run(async () => setLogins([{ number: s.number, name: s.name, pin: await backend.resetPin(s.id) }]))}>අලුත් PIN</button>
                        <button onClick={() => setRemoving(s.id)}>අයින් කරන්න</button>
                      </>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <form onSubmit={add}>
        <label htmlFor="names">ළමයින් එකතු කරන්න (පේළියකට එක නමයි)</label>
        <textarea id="names" name="names" rows={4} required />
        <p className="note">මුල් නම විතරක් ඇති. උපන් දිනය, දුරකථන අංක වගේ දේවල් දාන්න එපා.</p>
        <button className="main" disabled={busy}>එකතු කරලා PIN හදන්න</button>
      </form>
    </section>
  )
}
