import { L } from '../lang'
import { useState, type FormEvent } from 'react'
import { backend } from '../backend'
import { Logo, TAG } from '../brand/Logo'
import { messageFor } from './Login'
import PasswordField from './PasswordField'

/** Opened by the link for a forgotten password. The teacher is already logged in by it. */
export default function NewPassword({ onDone }: { onDone(): void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const password = String(new FormData(e.currentTarget).get('password'))
    setBusy(true)
    setError('')
    try {
      await backend.setPassword(password)
      onDone()
    } catch (e) {
      setError(messageFor(e))
      setBusy(false)
    }
  }
  return (
    <main className="page teacher">
      <div className="brand"><Logo /><span>{TAG}</span></div>
      <h1>{L('අලුත් password එකක්', 'A new password')}</h1>
      <form className="card" onSubmit={save}>
        <p className="error" role="alert">{error}</p>
        <PasswordField fresh />
        <button className="main" disabled={busy}>{L('Save කරලා login වෙන්න', 'Save and log in')}</button>
      </form>
    </main>
  )
}
