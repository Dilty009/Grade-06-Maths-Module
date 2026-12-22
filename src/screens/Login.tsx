import { useState, type FormEvent } from 'react'
import { backend } from '../backend'
import { TRIAL_LOGIN } from '../backend/local'
import { BackendError, type User } from '../backend/types'
import { useApp } from '../store'

const MESSAGES: Record<BackendError['code'], string> = {
  'bad-login': 'විස්තර ගැළපෙන්නේ නැහැ. ආයේ බලලා දාන්න.',
  offline: 'මුලින් ම ඇතුළු වෙන්න internet ඕන. ඊට පස්සේ නැතුවත් පුළුවන්.',
  'confirm-email': 'ඔයාගේ email එකට link එකක් යැව්වා. ඒක ඔබලා ආයේ ඇතුළු වෙන්න.',
  failed: 'වැඩේ වුණේ නැහැ. ටිකකින් ආයේ උත්සාහ කරන්න.',
}
export const messageFor = (error: unknown) => MESSAGES[error instanceof BackendError ? error.code : 'failed']

export default function Login() {
  const enter = useApp((s) => s.enter)
  const [who, setWho] = useState<'student' | 'teacher'>('student')
  const [newTeacher, setNewTeacher] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const run = async (login: () => Promise<User>) => {
    setBusy(true)
    setError('')
    try {
      await enter(await login())
    } catch (e) {
      setError(messageFor(e))
      setBusy(false)
    }
  }

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const field = (name: string) => String(form.get(name) ?? '').trim()
    if (who === 'student') {
      void run(() => backend.loginStudent(field('class').toUpperCase(), Number(field('number')), field('pin')))
    } else {
      const password = String(form.get('password') ?? '')
      void run(() => (newTeacher ? backend.signUpTeacher : backend.loginTeacher)(field('email'), password))
    }
  }

  return (
    <main className="login">
      <div className="hero" aria-hidden="true">
        <i className="plate" /><i className="rod" /><i className="rod" /><i className="cube" /><i className="cube" /><i className="cube" />
      </div>
      <div className="sheet">
        <h1>6 ශ්‍රේණිය ගණිතය</h1>
        <p className="lead">අතින් අල්ලලා, හදලා, හොයාගෙන ඉගෙන ගමු</p>
        <div className="tabs">
          <button aria-pressed={who === 'student'} onClick={() => { setWho('student'); setError('') }}>මම ළමයෙක්</button>
          <button aria-pressed={who === 'teacher'} onClick={() => { setWho('teacher'); setError('') }}>මම ගුරුවරයෙක්</button>
        </div>
        {backend.trial ? (
          <div className="trial">
            <p>මේක අත්හදා බලන පිටපතක්. හැම දෙයක් ම save වෙන්නේ මේ device එකේ විතරයි. ළමයින්ගේ ඇත්ත නම් දාන්න එපා.</p>
            <button
              className="main" disabled={busy}
              onClick={() => run(() => who === 'student'
                ? backend.loginStudent(TRIAL_LOGIN.classCode, TRIAL_LOGIN.number, TRIAL_LOGIN.pin)
                : backend.loginTeacher('', ''))}
            >{who === 'student' ? 'නියැදි ළමයෙක් විදියට යන්න' : 'නියැදි ගුරුවරයා විදියට යන්න'}</button>
          </div>
        ) : null}
        {who === 'student' ? (
          <form key="student" onSubmit={submit}>
            <label htmlFor="class">පන්ති කේතය</label>
            <input id="class" name="class" required autoCapitalize="characters" autoComplete="off" maxLength={6} placeholder="ABC234" />
            <div className="pair">
              <div><label htmlFor="number">අංකය</label><input id="number" name="number" required inputMode="numeric" pattern="[0-9]{1,3}" autoComplete="off" /></div>
              <div><label htmlFor="pin">PIN එක</label><input id="pin" name="pin" type="password" required inputMode="numeric" pattern="[0-9]{6}" autoComplete="off" /></div>
            </div>
            <button className={backend.trial ? 'quiet' : 'main'} disabled={busy}>ඇතුළු වෙන්න</button>
            <p className="note">පන්ති කේතය, අංකය සහ PIN එක දෙන්නේ ඔයාගේ ගුරුවරයා.</p>
          </form>
        ) : backend.trial ? null : (
          <form key="teacher" onSubmit={submit}>
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required autoComplete="email" />
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" required minLength={8} autoComplete={newTeacher ? 'new-password' : 'current-password'} />
            <button className="main" disabled={busy}>{newTeacher ? 'ගිණුම හදන්න' : 'ඇතුළු වෙන්න'}</button>
            <button type="button" className="quiet" onClick={() => setNewTeacher(!newTeacher)}>
              {newTeacher ? 'ගිණුමක් තියෙනවා' : 'අලුත් ගිණුමක් හදන්න'}
            </button>
          </form>
        )}
        <p className="error" role="alert">{error}</p>
      </div>
    </main>
  )
}
