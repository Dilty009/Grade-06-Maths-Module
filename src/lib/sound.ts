import { isFeeling, stopVibrating, vibrate, type Feeling } from './haptics'
import { readJson, writeJson } from './storage'

let context: AudioContext | null = null
let output: AudioNode | null = null
let noise: AudioBuffer | null = null
let muted = readJson('g6.muted', false)

/** One switch for the sound and the vibration. */
export const isMuted = () => muted
export function setMuted(value: boolean) {
  muted = value
  writeJson('g6.muted', value)
  if (value) stopVibrating()
}

function begin() {
  if (!context) {
    context = new AudioContext()
    const limiter = context.createDynamicsCompressor()
    limiter.connect(context.destination)
    // A quiet echo makes the bells sound as if they are outdoors.
    const echo = context.createDelay()
    const fade = context.createGain()
    echo.delayTime.value = 0.17
    fade.gain.value = 0.24
    const input = context.createGain()
    input.connect(limiter)
    input.connect(echo).connect(fade).connect(limiter)
    fade.connect(echo)
    output = input
    noise = context.createBuffer(1, context.sampleRate, context.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  void context.resume()
  return context
}

interface Tone { type?: OscillatorType; to?: number; volume?: number; length?: number; at?: number }

function tone(frequency: number, { type = 'triangle', to, volume = 0.15, length = 0.25, at = 0 }: Tone = {}) {
  const start = context!.currentTime + at
  const source = context!.createOscillator()
  const level = context!.createGain()
  source.type = type
  source.frequency.setValueAtTime(frequency, start)
  if (to) source.frequency.exponentialRampToValueAtTime(to, start + length)
  level.gain.setValueAtTime(0.0001, start)
  level.gain.exponentialRampToValueAtTime(volume, start + 0.012)
  level.gain.exponentialRampToValueAtTime(0.0001, start + length)
  source.connect(level).connect(output!)
  source.start(start)
  source.stop(start + length + 0.02)
}

function hiss(from: number, to: number, volume: number, length: number, at = 0) {
  const start = context!.currentTime + at
  const source = context!.createBufferSource()
  const filter = context!.createBiquadFilter()
  const level = context!.createGain()
  source.buffer = noise
  source.loop = true
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(from, start)
  filter.frequency.exponentialRampToValueAtTime(to, start + length)
  level.gain.setValueAtTime(0.0001, start)
  level.gain.exponentialRampToValueAtTime(volume, start + Math.min(0.03, length / 4))
  level.gain.exponentialRampToValueAtTime(0.0001, start + length)
  source.connect(filter).connect(level).connect(output!)
  source.start(start, Math.random() * 0.5)
  source.stop(start + length + 0.02)
}

const bell = (frequency: number, at: number, volume = 0.13) => {
  tone(frequency, { type: 'sine', volume, length: 0.7, at })
  tone(frequency * 2.01, { type: 'sine', volume: volume * 0.35, length: 0.35, at })
}

const SOUNDS = {
  tap: () => tone(520, { to: 760, volume: 0.07, length: 0.08 }),
  place: () => { tone(240, { to: 110, volume: 0.25, length: 0.12 }); hiss(1800, 300, 0.09, 0.07) },
  wrong: () => { tone(230, { to: 170, volume: 0.13, length: 0.2 }); tone(190, { to: 130, volume: 0.13, length: 0.3, at: 0.17 }) },
  found: () => [659, 784, 1047].forEach((f, i) => bell(f, i * 0.07)),
  right: () => [523, 659, 784, 1047, 1319].forEach((f, i) => bell(f, i * 0.075)),
  done: () => {
    ;[523, 523, 523, 698, 880, 1047].forEach((f, i) => tone(f, { type: 'sawtooth', volume: 0.06, length: i > 2 ? 0.5 : 0.13, at: [0, 0.14, 0.28, 0.42, 0.6, 0.78][i] }))
    ;[349, 440, 523, 698].forEach((f) => bell(f, 0.78, 0.08))
  },
  star: () => { bell(1175, 0, 0.12); bell(1760, 0.06, 0.12) },
  whoosh: () => hiss(300, 2600, 0.1, 0.55),
  rocket: () => tone(500, { type: 'sine', to: 1700, volume: 0.025, length: 0.65 }),
  boom: () => { hiss(1500, 90, 0.32, 0.8); tone(110, { type: 'sine', to: 38, volume: 0.3, length: 0.45 }); hiss(7000, 3500, 0.035, 0.7, 0.18) },
  deal: () => [0, 1, 2, 3].forEach((i) => hiss(900, 3200, 0.06, 0.12, 0.3 + i * 0.13)),
  horn: () => { for (const at of [0, 0.16]) for (const f of [392, 494]) tone(f, { type: 'square', volume: 0.025, length: 0.12, at }) },
  train: () => {
    for (const at of [0, 0.34]) for (const f of [587, 740]) tone(f, { type: 'square', volume: 0.025, length: at ? 0.6 : 0.24, at })
    for (let i = 0; i < 9; i++) hiss(1400, 300, 0.1, 0.1, 0.3 + i * 0.19 + i * i * 0.006)
  },
  clap: () => [0, 1, 2].forEach(() => hiss(3800, 1200, 0.07, 0.05, Math.random() * 0.12)),
}

/** For a moment that is felt more than, or without, its sound. Call it after `play`, whose feeling it replaces. */
export function feel(feeling: Feeling) {
  if (!muted) vibrate(feeling)
}

/** Plays a sound. Where there is a feeling of the same name, an Android phone vibrates with it. */
export function play(name: keyof typeof SOUNDS) {
  if (muted) return
  if (isFeeling(name)) vibrate(name)
  try {
    begin()
    SOUNDS[name]()
  } catch {
    // The app works the same without sound.
  }
}

/**
 * Speaks a recording, then calls back, `tail` seconds before its end so that the last notes ring on.
 * Also calls back when the sound is off or cannot be played. Returns a way to stop it.
 */
export function say(recording: string, done: () => void, tail = 0) {
  if (muted) {
    done()
    return () => {}
  }
  const voice = new Audio(recording)
  voice.onended = voice.onerror = done
  voice.ontimeupdate = () => { if (voice.duration - voice.currentTime < tail) done() }
  voice.play().catch(done)
  return () => {
    voice.onended = voice.onerror = voice.ontimeupdate = null
    voice.pause()
  }
}
