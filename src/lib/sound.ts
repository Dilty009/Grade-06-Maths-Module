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

interface Tone { type?: OscillatorType; to?: number; volume?: number; length?: number; at?: number; /** Seconds until it is at its loudest. */ swell?: number }

function tone(frequency: number, { type = 'triangle', to, volume = 0.15, length = 0.25, at = 0, swell = 0.012 }: Tone = {}) {
  const start = context!.currentTime + at
  const source = context!.createOscillator()
  const level = context!.createGain()
  source.type = type
  source.frequency.setValueAtTime(frequency, start)
  if (to) source.frequency.exponentialRampToValueAtTime(to, start + length)
  level.gain.setValueAtTime(0.0001, start)
  level.gain.exponentialRampToValueAtTime(volume, start + swell)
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
  /** The crown: a long call of trumpets, and bells. */
  crown: () => {
    ;[[523, 0, 0.2], [523, 0.22, 0.2], [659, 0.44, 0.2], [784, 0.66, 0.55], [659, 1.22, 0.2], [784, 1.44, 0.2], [1047, 1.66, 1.8]].forEach(([f, at, length]) => { tone(f, { type: 'sawtooth', volume: 0.055, length, at }); tone(f * 0.75, { type: 'sawtooth', volume: 0.03, length, at }) })
    ;[262, 392, 523, 659, 784].forEach((f) => tone(f, { volume: 0.06, length: 2, at: 1.66 }))
    ;[1047, 1319, 1568, 2093].forEach((f, i) => bell(f, 1.75 + i * 0.09, 0.09))
  },
  /** A leap through the air. */
  leap: () => { tone(260, { type: 'sine', to: 980, volume: 0.16, length: 0.32 }); hiss(500, 3000, 0.07, 0.7) },
  /** Both feet on the ground again. */
  land: () => { tone(170, { type: 'sine', to: 70, volume: 0.3, length: 0.16 }); hiss(2400, 500, 0.1, 0.12); [784, 1047].forEach((f, i) => bell(f, 0.03 + i * 0.07, 0.09)) },
  /** On a drum, until the crown is on. */
  roll: () => { for (let i = 0; i < 34; i++) hiss(4200, 1900, 0.015 + (i / 34) * 0.06, 0.05, i * 0.041); tone(62, { type: 'sine', to: 88, volume: 0.12, length: 1.4, swell: 1.1 }) },
  /** Something great comes up out of the sea. */
  rumble: () => { hiss(140, 700, 0.35, 2.6); tone(48, { type: 'sine', to: 96, volume: 0.3, length: 2.6 }) },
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

/** One note of a rising scale, for things that light up one after the other. */
export function chime(step: number) {
  if (muted) return
  try {
    begin()
    const scale = [0, 2, 4, 7, 9]
    bell(392 * 2 ** ((scale[step % 5] + 12 * Math.floor(step / 5)) / 12), 0, 0.14)
  } catch { /* As in `play`. */ }
}

/** The parts of the music while the stars write a name, half a second each. After them comes the last chord. */
export const GATHERING = 6
const CHORDS = [[48, 55, 64, 67], [53, 60, 65, 69], [55, 62, 67, 71]]
/** Soft strings under a harp that climbs, and more and more little bells: stars that come together. Call it once for each part, and once more for the chord. */
export function starlight(part: number) {
  if (muted) return
  try {
    begin()
    const pitch = (key: number) => 440 * 2 ** ((key - 69) / 12)
    if (part >= GATHERING) {
      ;[36, 48, 55, 60, 64, 67, 72].forEach((key) => { for (const off of [1, 1.004]) tone(pitch(key) * off, { volume: 0.032, length: 3.4, swell: 0.12 }) })
      ;[72, 76, 79, 84, 88, 91, 96].forEach((key, i) => bell(pitch(key), i * 0.055, 0.085))
      hiss(6000, 9000, 0.03, 1.6)
      return
    }
    const chord = CHORDS[Math.floor(part / 2)]
    if (part % 2 === 0) for (const key of chord) for (const off of [1, 1.004]) tone(pitch(key) * off, { volume: 0.026 + part * 0.003, length: 1.35, swell: 0.45 })
    // The harp: up through the chord, a little higher each time.
    for (let i = 0; i < 4; i++) tone(pitch(chord[i] + 12 + (part % 2) * 12), { type: 'sine', volume: 0.075, length: 0.6, at: i * 0.125 })
    const scale = [0, 2, 4, 7, 9]
    for (let i = 0; i < 2 + part; i++) tone(pitch(84 + scale[Math.floor(Math.random() * 5)] + (Math.random() < 0.4 ? 12 : 0)), { type: 'sine', volume: 0.028, length: 0.45, at: Math.random() * 0.5 })
  } catch { /* As in `play`. */ }
}

/** Seconds of one part of the march. */
export const BAR = 2
const MARCH: [tune: [number, number][], bass: number][] = [
  [[[67, 0], [67, 0.75], [67, 1], [72, 1.5], [76, 2.5], [74, 3], [72, 3.5]], 48], [[[74, 0], [74, 0.75], [76, 1], [77, 1.5], [74, 2.5], [71, 3], [67, 3.5]], 43],
  [[[76, 0], [76, 0.75], [77, 1], [79, 1.5], [84, 2.5], [79, 3], [76, 3.5]], 48], [[[77, 0], [76, 0.75], [74, 1], [79, 1.5], [71, 2.5], [72, 3]], 43],
  [[[81, 0], [81, 0.75], [79, 1], [77, 1.5], [81, 2.5], [79, 3], [77, 3.5]], 41], [[[79, 0], [77, 0.75], [76, 1], [84, 1.5], [79, 2.5], [76, 3], [72, 3.5]], 48],
  [[[74, 0], [76, 0.75], [77, 1], [79, 1.5], [81, 2.5], [83, 3], [86, 3.5]], 43], [[[84, 0], [79, 0.75], [79, 1], [84, 1.5], [88, 2.5]], 48],
]
/** The music of the parade, written for the app: brass, a bass drum and a snare. Call it once for each part. */
export function march(part: number) {
  if (muted) return
  try {
    begin()
    const [tune, bass] = MARCH[part % MARCH.length]
    const beat = BAR / 4, pitch = (key: number) => 440 * 2 ** ((key - 69) / 12)
    tune.forEach(([key, at], i) => {
      const length = ((tune[i + 1]?.[1] ?? 4) - at) * beat * 0.92
      tone(pitch(key), { type: 'sawtooth', volume: 0.045, length, at: at * beat })
      tone(pitch(key) * 1.004, { type: 'square', volume: 0.016, length, at: at * beat })
      tone(pitch(key - 12), { type: 'triangle', volume: 0.05, length, at: at * beat })
    })
    for (let i = 0; i < 4; i++) {
      tone(pitch(bass - (i % 2 ? 5 : 0)), { volume: 0.12, length: 0.3, at: i * beat })
      if (i % 2 === 0) tone(95, { type: 'sine', to: 42, volume: 0.24, length: 0.22, at: i * beat })
      else for (const at of [0, 0.25, 0.5]) hiss(5200, 2400, at ? 0.03 : 0.06, 0.07, (i + at) * beat)
    }
  } catch { /* As in `play`. */ }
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
