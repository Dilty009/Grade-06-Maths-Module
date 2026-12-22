import { readJson, writeJson } from './storage'

let context: AudioContext | null = null
let muted = readJson('g6.muted', false)

export const isMuted = () => muted
export function setMuted(value: boolean) {
  muted = value
  writeJson('g6.muted', value)
}

const TUNES = { place: [330], found: [523, 659], wrong: [196], done: [523, 659, 784, 1047] }

export function play(name: keyof typeof TUNES) {
  if (muted) return
  try {
    context ??= new AudioContext()
    void context.resume()
    TUNES[name].forEach((frequency, i) => {
      const start = context!.currentTime + i * 0.1
      const tone = context!.createOscillator()
      const volume = context!.createGain()
      tone.type = 'triangle'
      tone.frequency.value = frequency
      volume.gain.setValueAtTime(0.16, start)
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.22)
      tone.connect(volume).connect(context!.destination)
      tone.start(start)
      tone.stop(start + 0.24)
    })
  } catch {
    // The app works the same without sound.
  }
}
