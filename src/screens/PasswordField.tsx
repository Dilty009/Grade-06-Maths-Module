import { L } from '../lang'
import { useState } from 'react'

/** `fresh` is for a password that is being chosen now. */
export default function PasswordField({ fresh }: { fresh: boolean }) {
  const [shown, setShown] = useState(false)
  return (
    <>
      <label htmlFor="password">{fresh ? L('අලුත් password එකක් (අකුරු 8ක් හරි වැඩියෙන්)', 'A new password (8 characters or more)') : 'Password'}</label>
      <input id="password" name="password" type={shown ? 'text' : 'password'} required minLength={fresh ? 8 : undefined} autoComplete={fresh ? 'new-password' : 'current-password'} autoCapitalize="none" autoCorrect="off" spellCheck={false} />
      <label className="showpass">{L(<><input type="checkbox" checked={shown} onChange={(e) => setShown(e.target.checked)} />Password එක පෙන්නන්න</>, <><input type="checkbox" checked={shown} onChange={(e) => setShown(e.target.checked)} />Show the password</>)}</label>
    </>
  )
}
