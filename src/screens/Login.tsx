import { changeMedium, L, medium } from '../lang'
import { useEffect, useState, type FormEvent } from 'react'
import { backend } from '../backend'
import { TRIAL_LOGIN } from '../backend/local'
import { Logo } from '../brand/Logo'
import { BackendError, type User } from '../backend/types'
import { useApp } from '../store'
import Hole from '../three/Hole'
import { useWorld } from '../three/world'
import TeacherLogin from './TeacherLogin'

const MESSAGES: Record<BackendError['code'], string> = {
  'bad-login': L('විස්තර නොගැළපේ. නැවත බලා ඇතුළත් කරන්න.', 'These details do not match. Check them and try again.'),
  offline: L('පළමු වරට login වීමට internet අවශ්‍ය ය. ඉන් පසු internet නොමැති ව ද login විය හැකි ය.', 'You need internet to log in the first time. After that you can go without it.'),
  'confirm-email': L('ඔබේ email එකට link එකක් යවා ඇත.', 'A link was sent to your email.'),
  'not-confirmed': L('Account එක තවමත් confirm කර නැත. Email එකට ලැබුණු link එක click කරන්න.', 'The account is not confirmed yet. Press the link in the email you received.'),
  registered: L('මෙම email එකෙන් account එකක් දැනටමත් ඇත. මුලින් යෙදූ password එකෙන් login වන්න.', 'There is already an account with this email. Log in with the password you chose before.'),
  'too-many': L('උත්සාහ කළ වාර ගණන වැඩි ය. පැයකින් පමණ නැවත උත්සාහ කරන්න.', 'Too many tries. Try again in about an hour.'),
  'weak-password': L('මෙම password එක ඉතා පහසු ය. වඩා දිග, අපහසු එකක් යොදන්න.', 'This password is too easy. Choose a longer, harder one.'),
  failed: L('එය සිදු නොවිණි. මඳ වේලාවකින් නැවත උත්සාහ කරන්න.', 'That did not work. Try again in a little while.'),
}
export const messageFor = (error: unknown) => MESSAGES[error instanceof BackendError ? error.code : 'failed']

/** The trial copy fills in the login of its sample child. */
const sample = backend.trial ? TRIAL_LOGIN : null

export default function Login() {
  const enter = useApp((s) => s.enter)
  const expired = backend.arrival === 'expired'
  const [who, setWho] = useState<'student' | 'teacher'>(expired || history.state?.who === 'teacher' ? 'teacher' : 'student')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // The spaceship sets off when the welcome has gone.
  useEffect(() => {
    useWorld.setState({ arriving: true })
    return () => useWorld.setState({ arriving: false })
  }, [])

  // Changing the medium loads the page again, and should not lose the choice between child and teacher.
  const choose = (to: typeof who) => {
    history.replaceState({ who: to }, '')
    setWho(to)
    setError('')
  }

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
    void run(() => backend.loginStudent(field('class').toUpperCase(), Number(field('number')), field('pin')))
  }

  return (
    <main className="login">
      <Hole shot="login" />
      <div className="sheet">
        <div className="brand">
          <Logo />
          <div className="mediums" role="group" aria-label="Medium">
            <button lang="si" aria-pressed={medium === 'si'} onClick={() => changeMedium('si')}>සිංහල</button>
            <button lang="en" aria-pressed={medium === 'en'} onClick={() => changeMedium('en')}>English</button>
          </div>
        </div>
        <h1>{who === 'student' ? L('6 ශ්‍රේණිය ගණිතය', 'Grade 6 Mathematics') : L('ගුරුවරයාගේ login එක', 'Teacher’s login')}</h1>
        {who === 'student' ? (
          <form key="student" onSubmit={submit}>
            <label htmlFor="class">Class code</label>
            <input id="class" name="class" required autoCapitalize="characters" autoComplete="off" maxLength={6} defaultValue={sample?.classCode} />
            <div className="pair">
              <div><label htmlFor="number">Number</label><input id="number" name="number" required inputMode="numeric" pattern="[0-9]{1,3}" autoComplete="off" defaultValue={sample?.number} /></div>
              <div><label htmlFor="pin">PIN</label><input id="pin" name="pin" type="password" required inputMode="numeric" pattern="[0-9]{6}" autoComplete="off" defaultValue={sample?.pin} /></div>
            </div>
            <button className="main" disabled={busy}>{L('Login', 'Log in')}</button>
          </form>
        ) : backend.trial ? (
          <button className="main" disabled={busy} onClick={() => run(() => backend.loginTeacher('', ''))}>{L('Sample ගුරුවරයකු ලෙස login වන්න', 'Go in as a sample teacher')}</button>
        ) : <TeacherLogin expired={expired} />}
        <p className="error" role="alert">{error}</p>
        <p className="note">{backend.trial
          ? L('මෙය trial copy එකකි. ළමයින්ගේ සැබෑ නම් ඇතුළත් නොකරන්න.', 'This is a trial copy. Do not enter the real names of children.')
          : who === 'student' && L('මේ තුන ම ඔබට දෙන්නේ ඔබේ ගුරුවරයා ය.', 'Your teacher will give you all three.')}</p>
        <button className="link" onClick={() => choose(who === 'student' ? 'teacher' : 'student')}>{who === 'student' ? L('මම ගුරුවරයෙක්මි', 'I am a teacher') : L('මම ළමයෙක්මි', 'I am a student')}</button>
      </div>
    </main>
  )
}
