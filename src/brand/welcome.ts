import { still } from '../lib/motion'

/*
 * The welcome is written in index.html, so that it is on the screen before the app has loaded. It moves by itself.
 * Here it only waits for its end, or for a touch, and then goes away.
 */
const LENGTH = 4000
const page = () => document.getElementById('welcome')

/** Seen already since the app was opened: after a change of medium the page loads again, without the show. */
const short = () => !page() || page()!.classList.contains('again')

/** Calls back when the welcome may end. `touched` is true if the person did not want to wait. */
export function afterWelcome(done: (touched: boolean) => void) {
  const element = page()
  if (!element || short()) {
    done(false)
    return () => {}
  }
  const wait = Math.max(0, LENGTH - (performance.now() - Number(element.dataset.from ?? 0)))
  const timer = setTimeout(() => done(false), still ? Math.min(wait, 1800) : wait)
  const touch = () => done(true)
  element.addEventListener('click', touch)
  return () => {
    clearTimeout(timer)
    element.removeEventListener('click', touch)
  }
}

/** The mark flies past the viewer, while the clouds close. */
export const leaveWelcome = () => page()?.classList.add('leaving')
export const endWelcome = () => page()?.remove()
export const isShort = short
