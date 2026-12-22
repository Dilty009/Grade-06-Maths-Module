import { L } from '../lang'
import { useRef, useState, type FormEvent } from 'react'
import type { ClassRoom } from '../backend/types'
import type { About } from './summary'
import { Avatar, Icon, lastPlayed } from './parts'

/** The children of the class, and the place to add more. */
export default function Children({ room, children, busy, onChild, onAdd }: {
  room: ClassRoom; children: About[]; busy: boolean; onChild(id: string): void; onAdd(names: string[]): Promise<void>
}) {
  const [adding, setAdding] = useState(children.length === 0)
  const form = useRef<HTMLFormElement>(null)
  const add = async (e: FormEvent) => {
    e.preventDefault()
    const names = String(new FormData(form.current!).get('names')).split('\n').map((n) => n.trim().slice(0, 60)).filter(Boolean)
    if (!names.length) return
    await onAdd(names)
    setAdding(false)
  }
  return (
    <>
      <p className="code">{L(<>පන්ති කේතය <b>{room.code}</b></>, <>Class code <b>{room.code}</b></>)}</p>
      {adding ? (
        <form className="card" ref={form} onSubmit={add}>
          <label htmlFor="names">{L('ළමයින්ගේ නම් (පේළියකට එක නමයි)', 'Names of the students (one name on each line)')}</label>
          <textarea id="names" name="names" rows={5} required />
          <p className="note">{L('මුල් නම විතරක් ඇති. උපන් දිනය, දුරකථන අංක වගේ දේවල් දාන්න එපා.', 'The first name is enough. Do not enter things like birthdays or phone numbers.')}</p>
          <button className="main" disabled={busy}>{L('එකතු කරලා PIN හදන්න', 'Add and make PINs')}</button>
          {children.length > 0 && <button type="button" className="quiet" onClick={() => setAdding(false)}>{L('එපා', 'Cancel')}</button>}
        </form>
      ) : <button className="main" onClick={() => setAdding(true)}>{L('+ ළමයින් එකතු කරන්න', '+ Add students')}</button>}
      {children.length > 0 && (
        <section className="card" aria-label={L("ළමයි", 'Students')}>
          <h2>{L(<>ළමයි {children.length}</>, <>Students {children.length}</>)}</h2>
          <ul className="people">
            {children.map((c) => (
              <li key={c.student.id}>
                <button onClick={() => onChild(c.student.id)}>
                  <Avatar {...c.student} />
                  <span><strong>{c.student.number}. {c.student.name}</strong><small>{lastPlayed(c.away)}</small></span>
                  <b>★ {c.stars}</b>
                  <Icon name="next" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
