import { L } from '../lang'
import { useEffect, useRef, useState } from 'react'
import { still } from '../lib/motion'
import { play } from '../lib/sound'
import { view } from '../three/world'
import { onMoment } from './bus'

const COLOURS = ['#ff4d6d', '#ffc93c', '#2fbf71', '#2f8bff', '#ff8a3c', '#c86bff', '#19c9c9']
const PRAISE = [L('ඉතා හොඳයි!', 'Excellent!'), L('විශිෂ්ටයි!', 'Superb!'), L('හරියට ම නිවැරදියි!', 'Exactly right!'), L('ඔබ දක්ෂ ය!', 'You are clever!'), L('අපූරු ය!', 'Wow!')]
const pick = <T,>(from: T[]) => from[Math.floor(Math.random() * from.length)]
const around = (spread: number) => (Math.random() - 0.5) * 2 * spread

interface Bit {
  kind: 'paper' | 'ribbon' | 'spark' | 'rocket' | 'ring'
  x: number; y: number; vx: number; vy: number
  colour: string; size: number; age: number; life: number
  turn: number; spin: number; wait: number
}

/** Confetti and fireworks over the whole window, panels included. The canvas only runs while something is flying. */
export default function Party() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [praise, setPraise] = useState<{ word: string; key: number } | null>(null)

  useEffect(() => {
    const element = canvas.current!
    const g = element.getContext('2d')!
    let bits: Bit[] = []
    let frame = 0
    let last = 0
    let hide = 0

    const add = (bit: Partial<Bit> & Pick<Bit, 'kind' | 'x' | 'y'>) => bits.push({
      vx: 0, vy: 0, colour: pick(COLOURS), size: 8, age: 0, life: 1, turn: Math.random() * 7, spin: around(9), wait: 0, ...bit,
    })
    const confetti = (x: number, y: number, count: number, power: number, direction = -Math.PI / 2, spread = 1, wait = 0) => {
      for (let i = 0; i < count; i++) {
        const a = direction + around(spread)
        const v = power * (0.4 + Math.random() * 0.8)
        add({
          kind: i % 6 ? 'paper' : 'ribbon', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          size: 6 + Math.random() * 7, life: 2.2 + Math.random() * 1.6, wait,
        })
      }
    }
    const explode = ({ x, y, colour, size }: Bit) => {
      play('boom')
      add({ kind: 'ring', x, y, colour, size: size * 13, life: 0.45 })
      const other = pick(COLOURS)
      for (let ring = 0; ring < 3; ring++) {
        const count = [30, 22, 12][ring]
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + ring * 0.2
          const v = size * [44, 30, 16][ring] * (0.93 + Math.random() * 0.14)
          add({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, colour: ring === 1 ? other : ring ? '#ffffff' : colour, size: size * [0.62, 0.55, 0.45][ring], life: 0.95 + Math.random() * 0.45 })
        }
      }
    }

    const draw = (time: number) => {
      const delta = Math.min((time - last) / 1000, 0.04)
      last = time
      const scale = Math.min(devicePixelRatio, 2)
      if (element.width !== Math.round(innerWidth * scale) || element.height !== Math.round(innerHeight * scale)) {
        element.width = Math.round(innerWidth * scale)
        element.height = Math.round(innerHeight * scale)
      }
      g.setTransform(scale, 0, 0, scale, 0, 0)
      g.clearRect(0, 0, innerWidth, innerHeight)
      const flying = bits
      bits = []
      for (const b of flying) {
        if (b.wait > 0) {
          b.wait -= delta
          if (b.wait <= 0 && b.kind === 'rocket') play('rocket')
          bits.push(b)
          continue
        }
        b.age += delta
        if (b.age > b.life || b.y > innerHeight + 40) {
          if (b.kind === 'rocket') explode(b)
          continue
        }
        bits.push(b)
        const light = b.kind === 'spark'
        const drag = Math.exp(-(light ? 2.6 : b.kind === 'rocket' ? 0 : 2.2) * delta)
        b.vx *= drag
        b.vy = b.vy * drag + (light ? 190 : b.kind === 'paper' || b.kind === 'ribbon' ? 620 : 0) * delta
        b.x += b.vx * delta
        b.y += b.vy * delta
        b.turn += b.spin * delta
        const left = 1 - b.age / b.life
        g.globalAlpha = Math.min(1, left * 2.5)
        g.fillStyle = g.strokeStyle = b.colour
        if (b.kind === 'ring') {
          g.lineWidth = 10 * left
          g.globalAlpha = left * 0.5
          g.beginPath()
          g.arc(b.x, b.y, b.size * Math.max(0, 1 - left * left), 0, 7)
          g.stroke()
        } else if (light || b.kind === 'rocket') {
          g.lineWidth = b.size
          g.lineCap = 'round'
          g.beginPath()
          g.moveTo(b.x, b.y)
          g.lineTo(b.x - b.vx * 0.055, b.y - b.vy * 0.055)
          g.stroke()
        } else {
          g.save()
          g.translate(b.x + Math.sin(b.turn) * 8, b.y)
          g.rotate(b.turn * 0.7)
          // Squeezing one side makes flat paper look as if it is tumbling.
          g.scale(1, Math.cos(b.turn * 1.7))
          if (b.kind === 'paper') g.fillRect(-b.size / 2, -b.size * 0.35, b.size, b.size * 0.7)
          else {
            g.lineWidth = 3.5
            g.beginPath()
            for (let i = 0; i <= 8; i++) g.lineTo((i - 4) * 4, Math.sin(i * 1.4 + b.turn * 2) * 4)
            g.stroke()
          }
          g.restore()
        }
      }
      g.globalAlpha = 1
      frame = bits.length ? requestAnimationFrame(draw) : 0
      if (!bits.length) g.clearRect(0, 0, innerWidth, innerHeight)
    }

    const stop = onMoment((moment) => {
      if (moment.kind !== 'cheer') return
      const { size, x, y, word } = moment
      if (size === 2) {
        setPraise({ word: word ?? pick(PRAISE), key: performance.now() })
        clearTimeout(hide)
        hide = window.setTimeout(() => setPraise(null), 1700)
      }
      if (still) return
      if (size === 1) confetti(view.x + view.width / 2, view.y + view.height * 0.42, 34, 620, -Math.PI / 2, 1.3)
      if (size === 2) {
        confetti(x, y, 46, 760)
        const unit = Math.min(1, Math.max(view.width, 320) / 620)
        for (let i = 0; i < 4; i++) {
          const top = view.y + view.height * (0.16 + Math.random() * 0.3)
          const life = 0.5 + Math.random() * 0.15
          const bottom = view.y + view.height
          add({
            kind: 'rocket', x: view.x + view.width * [0.28, 0.72, 0.5, 0.2 + Math.random() * 0.6][i], y: bottom,
            vy: (top - bottom) / life, life, size: 4 + 5 * unit, wait: 0.01 + i * 0.22,
          })
        }
      }
      if (size === 3) {
        for (let i = 0; i < 3; i++) {
          confetti(0, innerHeight * 0.75, 38, 1500, -1.05, 0.35, i * 0.4)
          confetti(innerWidth, innerHeight * 0.75, 38, 1500, -Math.PI + 1.05, 0.35, i * 0.4 + 0.15)
        }
      }
      if (!frame) {
        last = performance.now()
        frame = requestAnimationFrame(draw)
      }
    })
    return () => {
      stop()
      clearTimeout(hide)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <>
      <canvas ref={canvas} className="party" aria-hidden="true" />
      {praise && (
        <div key={praise.key} className="praise" aria-hidden="true" style={{ left: view.x + view.width / 2, top: view.y + view.height * 0.4 }}>
          <strong>{praise.word}</strong>
        </div>
      )}
    </>
  )
}
