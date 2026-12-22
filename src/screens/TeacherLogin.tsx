import { useState, type FormEvent } from 'react'
import { backend } from '../backend'
import { BackendError } from '../backend/types'
import { useApp } from '../store'
import { messageFor } from './Login'
import PasswordField from './PasswordField'

type Mode = 'login' | 'new' | 'forgot' | 'mail'
const BUTTON = { login: 'ඇතුළු වෙන්න', new: 'ගිණුම හදන්න', forgot: 'Link එකක් එවන්න' }

/** Logging in, making an account, and the ways out when either gets stuck. */
export default function TeacherLogin({ expired }: { expired: boolean }) {
  const enter = useApp((s) => s.enter)
  const [mode, setMode] = useState<Mode>('login')
  // Kept while the teacher moves between the forms.
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(expired ? 'මේ link එක කලින් පාවිච්චි කරලා, නැත්නම් පරණ වැඩියි. ගිණුම හැදුවා නම් email එකයි password එකයි දාලා ඇතුළු වෙන්න.' : '')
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
        setError(code === 'bad-login' ? 'Email එක හරි password එක හරි වැරදියි. ආයේ බලලා දාන්න.' : messageFor(e))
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
        return go('login', `${email} වලින් ගිණුමක් තියෙනවා නම්, අලුත් password එකක් දාන්න link එකක් දැන් එනවා. Spam එකත් බලන්න.`)
      }
      await enter(await (mode === 'new' ? backend.signUpTeacher : backend.loginTeacher)(email, password))
    })
  }
  const resend = () => attempt(async () => {
    await backend.resendConfirmation(email)
    setNotice(`${email} එකට අලුත් link එකක් යැව්වා. අන්තිමට ආපු email එකේ link එක ඔබන්න.`)
  })

  if (mode === 'mail') return (
    <div>
      <p className="notice" role="status">{notice || <><b>{email}</b> එකට link එකක් යැව්වා. ඒක එක පාරක් ඔබන්න, එතකොට ගිණුම හැදිලා කෙලින් ම ඇතුළු වෙනවා. Spam එකත් බලන්න.</>}</p>
      <p className="error" role="alert">{error}</p>
      <button className="main" onClick={() => go('login')}>Link එක එබුවා, දැන් ඇතුළු වෙන්න</button>
      <button className="quiet" disabled={busy} onClick={resend}>Email එක ආවේ නැද්ද? ආයේ එවන්න</button>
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
      {unconfirmed && <button type="button" className="quiet" disabled={busy} onClick={resend}>තහවුරු කරන link එක ආයේ එවන්න</button>}
      {mode === 'login' && <button type="button" className="link" onClick={() => go('forgot')}>Password එක අමතකද?</button>}
      <button type="button" className="quiet" onClick={() => go(mode === 'login' ? 'new' : 'login')}>{mode === 'login' ? 'අලුත් ගිණුමක් හදන්න' : 'මට ගිණුමක් තියෙනවා'}</button>
    </form>
  )
}
