import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useDrag } from '../../three/motion'
import { World } from '../../three/World'
import { isCoin, MONEY_PLACES, MONEY_VALUE, type MoneyPlace } from './money'
import { MONEY_COLOUR } from './text'

const PITCH = 1.86
const trayX = (place: MoneyPlace) => (MONEY_PLACES.indexOf(place) - 1.5) * PITCH
const TRAY_Z = -0.75
const TRAY = { width: 1.66, depth: 3.1 }
const NOTE = { width: 1.42, depth: 0.78 }
const COIN = 0.42

// Our own simple play money, not copies of real notes.
const NOTE_COLOUR: Record<number, string> = {
  20: '#b0568f', 50: '#3f7fb5', 100: '#e2703a', 500: '#7d62ab', 1000: '#5a9b48', 5000: '#b8973a',
}
const COIN_COLOUR: Record<number, string> = { 1: '#c9a24a', 5: '#e3b73c', 10: '#b9c3c8' }

function paint(width: number, height: number, draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function write(g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number) {
  g.font = `700 ${size}px "Gemunu Libre", "Trebuchet MS", sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'
  const box = g.measureText(text)
  g.fillText(text, x, y + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2)
}

const noteFace = (value: number) =>
  paint(320, 160, (g) => {
    g.fillStyle = NOTE_COLOUR[value]
    g.fillRect(0, 0, 320, 160)
    g.fillStyle = 'rgba(255,255,255,.22)'
    for (let i = 0; i < 6; i++) {
      g.beginPath()
      g.arc(160, 80, 150 - i * 24, 0, Math.PI * 2)
      g.fill()
    }
    g.strokeStyle = '#fff'
    g.lineWidth = 6
    g.strokeRect(11, 11, 298, 138)
    g.fillStyle = '#fff'
    g.strokeStyle = 'rgba(0,0,0,.35)'
    write(g, String(value), 160, 80, 104)
  })

const coinFace = (value: number) =>
  paint(160, 160, (g) => {
    g.fillStyle = COIN_COLOUR[value]
    g.fillRect(0, 0, 160, 160)
    g.strokeStyle = 'rgba(70,50,10,.55)'
    g.lineWidth = 6
    g.beginPath()
    g.arc(80, 80, 64, 0, Math.PI * 2)
    g.stroke()
    g.fillStyle = '#3f300c'
    write(g, String(value), 80, 80, value === 10 ? 84 : 96)
  })

const noteGeometry = new THREE.BoxGeometry(NOTE.width, 0.035, NOTE.depth)
const noteTop = new THREE.PlaneGeometry(NOTE.width, NOTE.depth)
const coinGeometry = new THREE.CylinderGeometry(COIN, COIN, 0.09, 28)
// Wider than the coin, so small fingers can catch it on a phone.
const coinGrip = new THREE.BoxGeometry(1.1, 0.1, 1.05)
const coinTop = new THREE.CircleGeometry(COIN * 0.97, 28)

interface ItemProps {
  value: number
  home: THREE.Vector3
  selected: boolean
  onTap(): void
  onDrop(place: MoneyPlace | null): void
}

function Item({ value, home, selected, onTap, onDrop }: ItemProps) {
  const group = useRef<THREE.Group>(null)
  const coin = isCoin(value)
  const texture = useMemo(() => (coin ? coinFace(value) : noteFace(value)), [coin, value])
  useEffect(() => () => texture.dispose(), [texture])
  const handlers = useDrag(
    group,
    (target) => {
      target.copy(home)
      if (selected) target.y += 0.4
    },
    onTap,
    (x, z) => {
      const inside = Math.abs(z - TRAY_Z) < TRAY.depth / 2 + 0.25
      onDrop((inside && MONEY_PLACES.find((p) => Math.abs(x - trayX(p)) < PITCH / 2)) || null)
    },
  )
  return (
    <group ref={group} position={home}>
      {coin && <mesh geometry={coinGrip} {...handlers}><meshBasicMaterial colorWrite={false} depthWrite={false} /></mesh>}
      <mesh geometry={coin ? coinGeometry : noteGeometry} castShadow {...handlers}>
        <meshStandardMaterial color={coin ? COIN_COLOUR[value] : NOTE_COLOUR[value]} roughness={0.5} />
      </mesh>
      <mesh geometry={coin ? coinTop : noteTop} rotation-x={-Math.PI / 2} position-y={coin ? 0.048 : 0.021} raycast={() => null}>
        <meshStandardMaterial map={texture} roughness={0.55} />
      </mesh>
    </group>
  )
}

function Tray({ place, onTap }: { place: MoneyPlace; onTap(): void }) {
  const label = useMemo(
    () => paint(320, 110, (g) => {
      g.fillStyle = MONEY_COLOUR[place]
      g.fillRect(0, 0, 320, 110)
      g.fillStyle = '#fff'
      write(g, String(MONEY_VALUE[place]), 160, 55, 92)
    }),
    [place],
  )
  useEffect(() => () => label.dispose(), [label])
  return (
    <group position={[trayX(place), 0, TRAY_Z]} onClick={(e) => { if (e.delta < 7) onTap() }}>
      <mesh position-y={0.03} receiveShadow>
        <boxGeometry args={[TRAY.width, 0.07, TRAY.depth]} />
        <meshStandardMaterial color={MONEY_COLOUR[place]} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.07, 0.24]} receiveShadow>
        <boxGeometry args={[TRAY.width - 0.16, 0.02, TRAY.depth - 0.64]} />
        <meshStandardMaterial color="#fff7e2" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.072, -TRAY.depth / 2 + 0.28]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.4, 0.48]} />
        <meshStandardMaterial map={label} roughness={0.8} />
      </mesh>
    </group>
  )
}

interface SceneProps {
  money: number[]
  /** The tray each note or coin is in, by its position in `money`. */
  trays: (MoneyPlace | null)[]
  selected: number | null
  onSelect(index: number): void
  onPut(index: number, place: MoneyPlace | null): void
  onTray(place: MoneyPlace): void
}

export default function MoneyScene({ money, trays, selected, onSelect, onPut, onTray }: SceneProps) {
  const homes = useMemo(() => {
    const perRow = money.length > 5 ? Math.ceil(money.length / 2) : money.length
    return money.map((_, i) => {
      const place = trays[i]
      if (place) {
        const order = trays.slice(0, i).filter((t) => t === place).length
        return new THREE.Vector3(trayX(place), 0.12 + order * 0.045, TRAY_Z - 0.58 + order * 0.42)
      }
      const row = Math.floor(i / perRow)
      const inRow = row ? money.length - perRow : perRow
      return new THREE.Vector3((i % perRow - (inRow - 1) / 2) * 1.5, 0.06, 1.72 + row * 1.2)
    })
  }, [money, trays])
  return (
    <World>
      {MONEY_PLACES.map((place) => <Tray key={place} place={place} onTap={() => onTray(place)} />)}
      {money.map((value, i) => (
        <Item
          key={i} value={value} home={homes[i]} selected={selected === i}
          onTap={() => onSelect(i)} onDrop={(place) => onPut(i, place)}
        />
      ))}
    </World>
  )
}
