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
  if (!value) return
  stopVibrating()
  fadeMusic(0.05)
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

/** A plank that falls into its place in a bridge: wood that climbs a scale. */
export function knock(step: number) {
  if (muted) return
  try {
    begin()
    const scale = [0, 2, 4, 7, 9]
    const f = 294 * 2 ** ((scale[step % 5] + 12 * Math.floor(step / 5)) / 12)
    tone(f, { type: 'sine', volume: 0.2, length: 0.2, swell: 0.004 })
    tone(f * 3.9, { type: 'sine', volume: 0.05, length: 0.07, swell: 0.003 })
    hiss(2200, 500, 0.06, 0.05)
  } catch { /* As in `play`. */ }
}

/** Golden planks fly to the middle of the world, and there an island comes up out of the sea. */
export function emerge() {
  if (muted) return
  try {
    begin()
    // A run of bells for the planks, and under it the water that begins to move.
    ;[60, 64, 67, 72, 74, 76, 79, 84, 86, 88, 91, 96].forEach((key, i) => bell(pitchOf(key), i * 0.15, 0.06 + i * 0.003))
    tone(pitchOf(36), { type: 'sine', to: pitchOf(43), volume: 0.22, length: 2.8, swell: 1.6 })
    hiss(180, 1500, 0.2, 1.5, 1.5)
    for (let i = 0; i < 9; i++) tone(420 + (i % 4) * 130, { type: 'sine', to: 900 + (i % 3) * 200, volume: 0.03, length: 0.12, at: 1.6 + i * 0.12 })
    // It is there: the waves fall back.
    const end = 2.8
    tone(98, { type: 'sine', to: 40, volume: 0.32, length: 0.6, at: end })
    hiss(5000, 400, 0.17, 1.6, end)
    for (const key of [48, 60, 64, 67, 72]) for (const off of [0.998, 1.003]) tone(pitchOf(key) * off, { volume: 0.03, length: 2.2, at: end, swell: 0.06 })
    ;[84, 88, 91, 96].forEach((key, i) => bell(pitchOf(key), end + i * 0.08, 0.08))
  } catch { /* As in `play`. */ }
}

/** The palace of the grand challenge rises: the ground shakes, a drum rolls, voices climb, and trumpets greet it. */
export function ascend() {
  if (muted) return
  try {
    begin()
    const end = 3.2
    hiss(110, 620, 0.3, end)
    tone(44, { type: 'sine', to: 88, volume: 0.28, length: end, swell: 0.5 })
    // Four chords, each higher and louder than the one before, like a choir.
    ;[[48, 55, 60, 64], [50, 57, 62, 65], [53, 60, 65, 69], [55, 62, 67, 71]].forEach((chord, i) => {
      for (const key of chord) for (const off of [0.997, 1.004]) tone(pitchOf(key) * off, { volume: 0.02 + i * 0.006, length: 1.05, at: i * 0.8, swell: 0.4 })
      chord.forEach((key, k) => tone(pitchOf(key + 24), { type: 'sine', volume: 0.03 + i * 0.006, length: 0.5, at: i * 0.8 + k * 0.2 }))
    })
    for (let i = 0; i < 40; i++) tone(92, { type: 'sine', to: 58, volume: 0.03 + (i / 40) ** 2 * 0.15, length: 0.1, at: 1.2 + i * 0.05 })
    // It stands.
    tone(110, { type: 'sine', to: 36, volume: 0.4, length: 0.7, at: end })
    hiss(11000, 4000, 0.12, 2, end)
    ;[[67, 0, 0.16], [67, 0.18, 0.16], [72, 0.36, 0.3], [76, 0.68, 0.3], [79, 1, 1.6]].forEach(([key, at, length]) => { brass(key, end + at, length, 0.07); brass(key - 12, end + at, length, 0.035) })
    for (const key of [36, 48, 55, 60, 64, 67]) for (const off of [0.998, 1.003]) tone(pitchOf(key) * off, { volume: 0.026, length: 2.8, at: end, swell: 0.08 })
    ;[84, 88, 91, 96, 100].forEach((key, i) => bell(pitchOf(key), end + 1 + i * 0.08, 0.07))
  } catch { /* As in `play`. */ }
}

/** Doors swing open on a great light: a soft chord that swells for `seconds`, until all is white, and bells that sparkle in it. */
export function radiance(seconds: number) {
  if (muted) return
  try {
    begin()
    hiss(140, 500, 0.16, 1)
    for (const key of [48, 55, 60, 64, 67, 71, 74]) for (const off of [0.997, 1.004]) tone(pitchOf(key) * off, { volume: 0.036, length: seconds + 1.2, swell: seconds })
    hiss(900, 9000, 0.05, seconds)
    ;[72, 76, 79, 83, 86, 88, 91, 95, 98, 100].forEach((key, i, all) => bell(pitchOf(key), 0.3 + (i / all.length) * (seconds - 0.3), 0.05))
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

/** The tune that is playing now has a volume of its own, so that it can fade out before its last note. */
let tune: GainNode | null = null
export function fadeMusic(seconds = 0.5) {
  if (!tune || !context) return
  const old = tune, now = context.currentTime
  tune = null
  old.gain.setValueAtTime(1, now)
  old.gain.linearRampToValueAtTime(0, now + seconds)
  setTimeout(() => old.disconnect(), seconds * 1000 + 100)
}
/** Lets `notes` be heard through the volume of the tune. */
function inTune(notes: () => void) {
  if (muted) return
  try {
    begin()
    // Notes for a sleeping sound system would pile up, and all be heard at once when it wakes.
    if (context!.state !== 'running') return
    const all = output
    if (!tune) {
      tune = context!.createGain()
      tune.connect(all!)
    }
    output = tune
    try { notes() } finally { output = all }
  } catch { /* As in `play`. */ }
}

/** A trumpet: bright when the note starts, softer while it is held. */
function brass(key: number, at: number, length: number, volume: number) {
  const start = context!.currentTime + at
  const filter = context!.createBiquadFilter()
  const level = context!.createGain()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(700, start)
  filter.frequency.exponentialRampToValueAtTime(4800, start + 0.05)
  filter.frequency.exponentialRampToValueAtTime(1900, start + length)
  level.gain.setValueAtTime(0.0001, start)
  level.gain.exponentialRampToValueAtTime(volume, start + 0.03)
  level.gain.setValueAtTime(volume, start + length * 0.6)
  level.gain.exponentialRampToValueAtTime(0.0001, start + length)
  filter.connect(level).connect(output!)
  for (const off of [0.997, 1.003]) {
    const source = context!.createOscillator()
    source.type = 'sawtooth'
    source.frequency.value = 440 * 2 ** ((key - 69) / 12) * off
    source.connect(filter)
    source.start(start)
    source.stop(start + length + 0.02)
  }
}

/** Seconds from one shake of the closed chest to the next, and how long it shakes. */
export const SHAKE = 1.6, SHAKING = 0.5
/** Bars of the secret little tune beside the closed chest. After them it is quiet, however long the child waits. */
const TIPTOE = [[45, 57, 60, 64], [45, 57, 62, 65], [45, 57, 60, 69], [40, 56, 59, 64]]
const WAITING = 8
/** Seconds after the press until the first full chord, when the treasure is out of the chest. */
const LIFT = 0.36
/** One bar each: the melody as key, beat and length in beats, the chord, the bass. */
const TREASURE: [melody: [number, number, number][], chord: number[], bass: number][] = [
  [[[72, 0, 0.5], [76, 0.5, 0.5], [79, 1, 1.5], [76, 2.5, 0.5], [79, 3, 1]], [60, 64, 67, 72], 36],
  [[[81, 0, 1.5], [79, 1.5, 0.5], [77, 2, 1], [81, 3, 1]], [60, 65, 69, 72], 41],
  [[[79, 0, 0.5], [81, 0.5, 0.5], [83, 1, 1], [86, 2, 1], [83, 3, 1]], [59, 62, 67, 71], 43],
]
const pitchOf = (key: number) => 440 * 2 ** ((key - 69) / 12)

/** The music of a treasure chest, written for the app. Each part belongs to something the chest does, which calls it at that moment. */
export const chestMusic = {
  /** It falls out of the sky. */
  fall: () => inTune(() => {
    tone(1500, { type: 'sine', to: 330, volume: 0.09, length: 0.56, swell: 0.1 })
    hiss(3000, 500, 0.05, 0.56)
  }),
  /** It hits the ground: heavy wood, and the gold inside jumps. */
  land: () => inTune(() => {
    tone(120, { type: 'sine', to: 42, volume: 0.4, length: 0.32 })
    hiss(900, 120, 0.25, 0.22)
    ;[2093, 2637, 2349, 3136].forEach((f, i) => tone(f, { type: 'sine', volume: 0.035, length: 0.3, at: 0.04 + i * 0.055 }))
  }),
  /** After its small bounce. */
  settle: () => inTune(() => { tone(150, { type: 'sine', to: 60, volume: 0.2, length: 0.16 }); hiss(1200, 250, 0.1, 0.1) }),
  /** It shakes once more: what can be in there? Call it for each shake, counted from 0. */
  shake: (count: number) => {
    if (count >= WAITING) return
    inTune(() => {
      for (let i = 0; i < 6; i++) {
        hiss(1700, 500, 0.07, 0.045, i * 0.083)
        tone(2350 + (i % 3) * 330, { type: 'sine', volume: 0.018, length: 0.12, at: i * 0.083 + 0.02 })
      }
      const [bass, ...keys] = TIPTOE[count % TIPTOE.length], step = SHAKE / 4
      // On tiptoe: short plucked notes, with an answer high above.
      ;[bass, keys[0], keys[1], keys[2]].forEach((key, i) => tone(pitchOf(key), { volume: i ? 0.09 : 0.15, length: 0.24, at: i * step }))
      ;[keys[2], keys[1]].forEach((key, i) => bell(pitchOf(key + 12), (2.5 + i) * step, 0.04))
      tone(pitchOf(keys[0]), { volume: 0.022, length: SHAKE, swell: 0.6 })
    })
  },
  /** The lid flies open, the treasure rises into the light, and the trumpets play its tune. */
  open: () => {
    fadeMusic(0.06)
    inTune(() => {
      // The hinge, and a harp that runs up to the first chord.
      tone(190, { type: 'sawtooth', to: 420, volume: 0.022, length: 0.3 })
      ;[55, 59, 62, 65, 67, 71, 74, 77, 79, 83].forEach((key, i) => tone(pitchOf(key), { type: 'sine', volume: 0.05 + i * 0.006, length: 0.5, at: i * (LIFT / 10) }))
      hiss(500, 7000, 0.07, LIFT + 0.05)

      const beat = 0.4, bar = beat * 4, end = LIFT + TREASURE.length * bar
      const drum = (at: number, volume: number) => tone(105, { type: 'sine', to: 44, volume, length: 0.26, at })
      const cymbal = (at: number, volume: number, length: number) => hiss(11000, 5000, volume, length, at)
      const strings = (keys: number[], at: number, length: number, volume: number) => {
        for (const key of keys) for (const off of [0.998, 1.003]) tone(pitchOf(key) * off, { volume, length, at, swell: 0.08 })
      }
      cymbal(LIFT, 0.09, 1.3)
      TREASURE.forEach(([melody, chord, bass], i) => {
        const start = LIFT + i * bar
        for (const [key, at, length] of melody) {
          brass(key, start + at * beat, length * beat * 0.95, 0.075)
          brass(key - 12, start + at * beat, length * beat * 0.95, 0.03)
        }
        strings(chord, start, bar + 0.1, 0.022)
        for (let b = 0; b < 4; b++) {
          tone(pitchOf(bass + (b % 2 ? 19 : 12)), { volume: 0.1, length: 0.32, at: start + b * beat })
          if (b % 2 === 0) drum(start + b * beat, 0.26)
          else hiss(5200, 2200, 0.05, 0.09, start + b * beat)
        }
        // The light turns behind the treasure: little bells, round and round.
        for (let n = 0; n < 8; n++) tone(pitchOf(chord[[0, 2, 3, 1][n % 4]] + 24), { type: 'sine', volume: 0.022, length: 0.35, at: start + n * beat / 2 })
      })
      // A roll into the last chord.
      for (let i = 0; i < 14; i++) hiss(5000, 2200, 0.012 + i * 0.004, 0.05, end - 2 * beat + i * (beat / 7))

      drum(end, 0.36)
      cymbal(end, 0.1, 2.2)
      ;[[84, 0.08], [79, 0.045], [76, 0.045], [72, 0.04]].forEach(([key, volume]) => brass(key, end, 1.7, volume))
      strings([36, 48, 55, 60, 64, 67], end, 3, 0.028)
      ;[72, 76, 79, 84, 88, 91, 96].forEach((key, i) => bell(pitchOf(key), end + 0.1 + i * 0.07, 0.07))
      ;[96, 91, 100, 96, 103].forEach((key, i) => tone(pitchOf(key), { type: 'sine', volume: 0.025, length: 0.7, at: end + 1 + i * 0.22 }))
    })
  },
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
