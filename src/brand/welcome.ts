import { L } from '../lang'
import { play, say } from '../lib/sound'
import english from './welcome-en.mp3?inline'
import sinhala from './welcome-si.mp3?inline'

/*
 * The welcome is written in index.html, so that it is on the screen before the app has loaded. It moves by itself.
 * Here it waits for the child to press the button, speaks, and then goes away. The press is needed: before the
 * first touch a browser lets no page make a sound.
 */
const page = () => document.getElementById('welcome')

/** Seen already since the app was opened: after a change of medium the page loads again, without the show. */
export const isShort = () => !page() || page()!.classList.contains('again')

/** Calls back when the welcome may end: after the voice, or at the next touch. */
export function afterWelcome(done: () => void) {
  const element = page()
  if (!element || isShort()) {
    done()
    return () => {}
  }
  let step: 'waiting' | 'speaking' | 'over' = 'waiting'
  let hush = () => {}
  const leave = () => {
    if (step === 'over') return
    step = 'over'
    done()
  }
  const touch = () => {
    if (step !== 'waiting') {
      if (step === 'speaking') hush()
      return leave()
    }
    step = 'speaking'
    element.classList.add('speaking')
    play('tap')
    hush = say(L(sinhala, english), leave, L(1.3, 0))
  }
  element.classList.add('ready')
  element.addEventListener('click', touch)
  return () => {
    if (step === 'speaking') hush()
    step = 'over'
    element.removeEventListener('click', touch)
  }
}

/** The mark flies past the viewer, while the clouds close. */
export const leaveWelcome = () => page()?.classList.add('leaving')
export const endWelcome = () => page()?.remove()
