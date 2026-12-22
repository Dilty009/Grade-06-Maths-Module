import { changeMedium, L, medium } from '../lang'
import { useState, type FormEvent } from 'react'
import { backend } from '../backend'
import { TRIAL_LOGIN } from '../backend/local'
import { Logo, TAG } from '../brand/Logo'
import { BackendError, type User } from '../backend/types'
import { useApp } from '../store'
import Hole from '../three/Hole'
import TeacherLogin from './TeacherLogin'

const MESSAGES: Record<BackendError['code'], string> = {
  'bad-login': L('විස්තර ගැළපෙන්නේ නැහැ. ආයේ බලලා දාන්න.', 'These details do not match. Check them and try again.'),
  offline: L('මුලින් ම login වෙන්න internet ඕන. ඊට පස්සේ නැතුවත් පුළුවන්.', 'You need internet to log in the first time. After that you can go without it.'),
  'confirm-email': L('ඔයාගේ email එකට link එකක් යැව්වා.', 'A link was sent to your email.'),
  'not-confirmed': L('Account එක තාම confirm කරලා නැහැ. Email එකට ආපු link එක click කරන්න.', 'The account is not confirmed yet. Press the link in the email you received.'),
  registered: L('මේ email එකෙන් account එකක් දැනටමත් තියෙනවා. මුලින් දාපු password එකෙන් login වෙන්න.', 'There is already an account with this email. Log in with the password you chose before.'),
  'too-many': L('වාර ගොඩක් try කළා. පැයකින් විතර ආයේ try කරන්න.', 'Too many tries. Try again in about an hour.'),
  'weak-password': L('මේ password එක ලේසියි වැඩියි. දිග, අමාරු එකක් දාන්න.', 'This password is too easy. Choose a longer, harder one.'),
  failed: L('වැඩේ වුණේ නැහැ. ටිකකින් ආයේ try කරන්න.', 'That did not work. Try again in a little while.'),
}
export const messageFor = (error: unknown) => MESSAGES[error instanceof BackendError ? error.code : 'failed']

export default function Login() {
  const enter = useApp((s) => s.enter)
  const expired = backend.arrival === 'expired'
  const [who, setWho] = useState<'student' | 'teacher'>(expired || history.state?.who === 'teacher' ? 'teacher' : 'student')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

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
        <Logo />
        <h1>{L('ගණිත ලෝකයට ඔයාලව සාදරෙන් පිළිගන්නවා!', 'Welcome to the World of Maths!')}</h1>
        <p className="lead">{L('6 ශ්‍රේණිය ගණිතය', 'Grade 6 Mathematics')} <b>{TAG}</b></p>
        <div className="mediums" role="group" aria-label="Medium">
          <button lang="si" aria-pressed={medium === 'si'} onClick={() => changeMedium('si')}><b>සිංහල</b> medium</button>
          <button lang="en" aria-pressed={medium === 'en'} onClick={() => changeMedium('en')}><b>English</b> medium</button>
        </div>
        <div className="tabs">
          <button aria-pressed={who === 'student'} onClick={() => choose('student')}>{L('මම ළමයෙක්', 'I am a student')}</button>
          <button aria-pressed={who === 'teacher'} onClick={() => choose('teacher')}>{L('මම ගුරුවරයෙක්', 'I am a teacher')}</button>
        </div>
        {backend.trial ? (
          <div className="trial">
            <p>{L('මේක trial copy එකක්. හැම දෙයක් ම save වෙන්නේ මේ device එකේ විතරයි. ළමයින්ගේ ඇත්ත නම් දාන්න එපා.', 'This is a trial copy. Everything is saved only on this device. Do not enter the real names of children.')}</p>
            <button
              className="main" disabled={busy}
              onClick={() => run(() => who === 'student'
                ? backend.loginStudent(TRIAL_LOGIN.classCode, TRIAL_LOGIN.number, TRIAL_LOGIN.pin)
                : backend.loginTeacher('', ''))}
            >{who === 'student' ? L('Sample ළමයෙක් විදියට login වෙන්න', 'Go in as a sample student') : L('Sample ගුරුවරයා විදියට login වෙන්න', 'Go in as a sample teacher')}</button>
          </div>
        ) : null}
        {who === 'student' ? (
          <form key="student" onSubmit={submit}>
            <label htmlFor="class">Class code</label>
            <input id="class" name="class" required autoCapitalize="characters" autoComplete="off" maxLength={6} placeholder="ABC234" />
            <div className="pair">
              <div><label htmlFor="number">Number</label><input id="number" name="number" required inputMode="numeric" pattern="[0-9]{1,3}" autoComplete="off" /></div>
              <div><label htmlFor="pin">PIN</label><input id="pin" name="pin" type="password" required inputMode="numeric" pattern="[0-9]{6}" autoComplete="off" /></div>
            </div>
            <button className={backend.trial ? 'quiet' : 'main'} disabled={busy}>{L('Login', 'Log in')}</button>
            <p className="note">{L('Class code එක, number එක සහ PIN එක දෙන්නේ ඔයාගේ ගුරුවරයා.', 'Your teacher will give you the class code, the number and the PIN.')}</p>
          </form>
        ) : backend.trial ? null : <TeacherLogin expired={expired} />}
        <p className="error" role="alert">{error}</p>
      </div>
    </main>
  )
}
