import { TAG } from '../brand/Logo'
import { FULL, FULL_BOX } from '../brand/paths'
import type { Character } from '../character'
import { COUNTRIES } from '../countries'
import { L } from '../lang'
import { portrait } from '../three/people/portrait'
import { pictureOf } from '../three/people/pictures'
import { GIRL, wear } from '../wardrobe'

const WIDE = 2000, HIGH = 1414
const TEAL = '#0d5c63', GOLD = '#e0a21b', INK = '#12343b'
const INKS = ['#d3263d', '#2468d8', '#138a4a']

/** Everything is drawn on this device, and nothing is sent anywhere. */
export async function drawCertificate(name: string, when: string, character: Character | null): Promise<HTMLCanvasElement> {
  await Promise.all(['700 80px "Gemunu Libre"', '600 40px "Noto Sans Sinhala"'].map((font) => document.fonts.load(font, 'Aසහ'))).catch(() => {})
  const canvas = document.createElement('canvas')
  canvas.width = WIDE
  canvas.height = HIGH
  const g = canvas.getContext('2d')!
  const box = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r) }
  const text = (words: string, x: number, y: number, size: number, colour: string, most = Infinity, family = '700 {}px "Gemunu Libre", "Noto Sans Sinhala", sans-serif') => {
    g.font = family.replace('{}', String(size))
    const wide = g.measureText(words).width
    if (wide > most) g.font = family.replace('{}', String(Math.floor((size * most) / wide)))
    g.fillStyle = colour
    g.fillText(words, x, y)
  }
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'

  g.fillStyle = TEAL
  g.fillRect(0, 0, WIDE, HIGH)
  g.fillStyle = '#fffaf0'
  box(46, 46, WIDE - 92, HIGH - 92, 34)
  g.fill()
  // Rays of light behind the child.
  const [cx, cy] = [1520, 760]
  g.save()
  g.clip()
  for (let i = 0; i < 28; i += 2) {
    g.beginPath()
    g.moveTo(cx, cy)
    g.arc(cx, cy, 1900, (i / 28) * Math.PI * 2, ((i + 1) / 28) * Math.PI * 2)
    g.fillStyle = '#fff0c4'
    g.fill()
  }
  const light = g.createRadialGradient(cx, cy, 40, cx, cy, 1500)
  light.addColorStop(0, '#fffaf000')
  light.addColorStop(0.75, '#fffaf0')
  g.fillStyle = light
  g.fillRect(0, 0, WIDE, HIGH)
  g.restore()
  g.strokeStyle = GOLD
  g.lineWidth = 8
  box(74, 74, WIDE - 148, HIGH - 148, 22)
  g.stroke()

  const x = 700, most = 1080
  // The logo as its owner uses it, in black.
  const logo = 560
  g.save()
  g.translate(x - logo / 2, 150)
  g.scale(logo / FULL_BOX[0], logo / FULL_BOX[0])
  g.fillStyle = '#000000'
  for (const d of Object.values(FULL)) g.fill(new Path2D(d), 'evenodd')
  g.restore()

  text(L('සහතිකය', 'Certificate'), x, 420, 64, GOLD, most)
  text(L('ගණිත ලෝකයේ ශූරයා', 'Champion of the World of Maths'), x, 545, 128, TEAL, most)
  text(name, x, 740, 150, '#c2304f', most)
  g.fillStyle = GOLD
  g.fillRect(x - 330, 790, 660, 6)
  const plain = '600 {}px "Noto Sans Sinhala", sans-serif'
  const lines = L(['6 ශ්‍රේණියේ ගණිතය, පළමු වාරයේ', 'මොඩියුල තුන ම නිම කර, මහා අභියෝගය ජය ගැනීම වෙනුවෙනි'], ['Finished all three modules of the first term', 'of Grade 6 Mathematics and won the grand challenge'])
  lines.forEach((line, i) => text(line, x, 880 + i * 62, 40, INK, most, plain))

  COUNTRIES.forEach((country, i) => {
    const at = x + (i - 1) * 350
    g.fillStyle = INKS[i]
    g.beginPath()
    for (let k = 0; k < 6; k++) g.lineTo(at + Math.cos((k / 6) * Math.PI * 2) * 44, 1062 + Math.sin((k / 6) * Math.PI * 2) * 44)
    g.fill()
    g.strokeStyle = '#ffffff'
    g.lineWidth = 9
    g.lineCap = g.lineJoin = 'round'
    g.beginPath()
    g.moveTo(at - 18, 1063)
    g.lineTo(at - 4, 1078)
    g.lineTo(at + 20, 1047)
    g.stroke()
    text(country.name, at, 1158, 42, INK, 330)
  })
  const d = new Date(when)
  text(`${[d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')}   ·   ${TAG}`, x, 1270, 38, '#48666c', most, plain)

  if (!character) {
    const crown = pictureOf('hat', 'champion', GIRL, 580)
    if (crown) g.drawImage(crown, 1275, 420)
    return canvas
  }
  const child = portrait(wear(character, 'hat', 'champion'), 860, 1240)
  if (child) {
    g.fillStyle = '#0d5c6326'
    g.beginPath()
    g.ellipse(1570, 1236, 210, 26, 0, 0, 7)
    g.fill()
    g.drawImage(child, 1140, 92)
  }
  return canvas
}

type Saver = { save(file: { filename: string; data: Blob }): Promise<unknown> }
/** Gives the picture to the phone's own share sheet, or downloads it. True when it was saved here. */
export async function saveCertificate(canvas: HTMLCanvasElement): Promise<boolean> {
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
  if (!blob) throw new Error('No picture')
  const filename = 'the-maths-class-certificate.png'
  if (import.meta.env.MODE === 'single') {
    // The test version runs in a frame that allows no ordinary download.
    const claude = (window as { claude?: { use(name: string): Promise<Saver | null> } }).claude
    const saver = await claude?.use('downloads')
    if (saver) {
      await saver.save({ filename, data: blob })
      return true
    }
  }
  const file = new File([blob], filename, { type: 'image/png' })
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file] })
    return false
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
  return true
}
