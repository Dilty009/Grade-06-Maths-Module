import { L } from '../lang'
import { useState, type FormEvent } from 'react'
import { backend } from '../backend'
import { BackendError } from '../backend/types'
import { useApp } from '../store'
import { messageFor } from './Login'
import PasswordField from './PasswordField'

type Mode = 'login' | 'new' | 'forgot' | 'mail'
const BUTTON = { login: L('Login', 'Log in'), new: L('Account එක හදන්න', 'Make an account'), forgot: L('Link එකක් එවන්න', 'Send a link') }

/** Logging in, making an account, and the ways out when either gets stuck. */
export default function TeacherLogin({ expired }: { expired: boolean }) {
  const enter = useApp((s) => s.enter)
  const [mode, setMode] = useState<Mode>('login')
  // Kept while the teacher moves between the forms.
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(expired ? L('මේ link එක කලින් පාවිච්චි කරලා, නැත්නම් පරණ වැඩියි. Account එක හැදුවා නම් email එකයි password එකයි දාලා login වෙන්න.', 'This link has been used before, or it is too old. If you have made an account, log in with your email and password.') : '')
  const [unconfirmed, setUnconfirmed] = useState(false)

  const go = (to: Mode, say = '') => {
    setMode(to)
    setError('')
    setNotice(say)
    setUnconfirmed(false)
  }
  const attempt = async (work: () => Promise<void>) => {
    setBusy(true)
    setError('')
    setUnconfirmed(false)
    try {
      await work()
    } catch (e) {
      const code = e instanceof BackendError ? e.code : 'failed'
      if (code === 'confirm-email') go('mail')
      else {
        setNotice('')
        if (code === 'registered') setMode('login')
        setUnconfirmed(code === 'not-confirmed')
        setError(code === 'bad-login' ? L('Email එක හරි password එක හරි වැරදියි. ආයේ බලලා දාන්න.', 'The email or the password is wrong. Check them and try again.') : messageFor(e))
      }
    }
    setBusy(false)
  }
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const password = String(new FormData(e.currentTarget).get('password') ?? '')
    void attempt(async () => {
      if (mode === 'forgot') {
        await backend.sendReset(email)
        return go('login', L(`${email} වලින් account එකක් තියෙනවා නම්, අලුත් password එකක් දාන්න link එකක් දැන් එනවා. Spam එකත් check කරන්න.`, `If there is an account for ${email}, a link to set a new password is on its way. Look in spam as well.`))
      }
      await enter(await (mode === 'new' ? backend.signUpTeacher : backend.loginTeacher)(email, password))
    })
  }
  const resend = () => attempt(async () => {
    await backend.resendConfirmation(email)
    setNotice(L(`${email} එකට අලුත් link එකක් යැව්වා. අන්තිමට ආපු email එකේ link එක click කරන්න.`, `A new link was sent to ${email}. Press the link in the latest email.`))
  })

  if (mode === 'mail') return (
    <div>
      <p className="notice" role="status">{notice || <>{L(<><b>{email}</b> එකට link එකක් යැව්වා. ඒක එක පාරක් click කරන්න, එතකොට account එක හැදිලා කෙලින් ම login වෙනවා. Spam එකත් check කරන්න.</>, <>A link was sent to <b>{email}</b>. Press it once. Your account will be made and you will be logged in. Look in spam as well.</>)}</>}</p>
      <p className="error" role="alert">{error}</p>
      <button className="main" onClick={() => go('login')}>{L('Link එක click කළා, දැන් login වෙන්න', 'I pressed the link, log in now')}</button>
      <button className="quiet" disabled={busy} onClick={resend}>{L('Email එක ආවේ නැද්ද? ආයේ එවන්න', 'No email? Send it again')}</button>
    </div>
  )
  return (
    <form onSubmit={submit}>
      {notice && <p className="notice" role="status">{notice}</p>}
      <p className="error" role="alert">{error}</p>
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value.trim())} />
      {mode !== 'forgot' && <PasswordField key={mode} fresh={mode === 'new'} />}
      <button className="main" disabled={busy}>{BUTTON[mode]}</button>
      {unconfirmed && <button type="button" className="quiet" disabled={busy} onClick={resend}>{L('Confirm කරන link එක ආයේ එවන්න', 'Send the confirmation link again')}</button>}
      {mode === 'login' && <button type="button" className="link" onClick={() => go('forgot')}>{L('Password එක අමතකද?', 'Forgot the password?')}</button>}
      <button type="button" className="quiet" onClick={() => go(mode === 'login' ? 'new' : 'login')}>{mode === 'login' ? L('අලුත් account එකක් හදන්න', 'Make a new account') : L('මට account එකක් තියෙනවා', 'I have an account')}</button>
    </form>
  )
}
