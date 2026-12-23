import { L } from '../lang'
import { still } from '../lib/motion'
import { play, say } from '../lib/sound'
import { port } from '../three/world'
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

/** The ship flies off, while the clouds close. */
export const leaveWelcome = () => page()?.classList.add('leaving', 'off')
export const endWelcome = () => page()?.remove()

/** In the two pictures: where the middle is, from the top, and the length of 1 in the measure of the 3D thing. Both as parts of the width. */
const PICTURES = { planet: { middle: 0.5, unit: 0.426 }, ship: { middle: 0.52, unit: 0.305 } }
const GLIDE = 1100

/** The planet and the ship glide to where they stand in 3D behind the login, and the welcome fades away over them. */
export function glideToLogin() {
  const element = page()
  if (!element || still) return endWelcome()
  const dark = element.querySelector<HTMLElement>('.dark')!
  const things = (['planet', 'ship'] as const).map((name) => {
    const box = element.querySelector<HTMLElement>(`.${name}`)!
    const { left, top, width } = box.getBoundingClientRect(), { middle, unit } = PICTURES[name]
    box.style.transformOrigin = `50% ${middle * width}px`
    return { box, goal: port[name], x: left + width / 2, y: top + middle * width, r: unit * width }
  })
  element.classList.add('leaving')
  const from = performance.now()
  const move = (now: number) => {
    const time = Math.min(1, Math.max(0, now - from) / GLIDE), p = Math.min(1, time / 0.75), way = p * p * (3 - 2 * p)
    // The login moves its picture into place meanwhile, so the goal is read again each time.
    for (const { box, goal, x, y, r } of things) {
      if (goal.r) box.style.transform = `translate(${(goal.x - x) * way}px, ${(goal.y - y) * way}px) scale(${1 + (goal.r / r - 1) * way})`
      box.style.opacity = String(Math.min(1, (1 - time) / 0.15))
    }
    dark.style.opacity = String(1 - Math.min(1, Math.max(0, time - 0.5) / 0.35))
    if (time < 1) requestAnimationFrame(move)
    else endWelcome()
  }
  requestAnimationFrame(move)
}
