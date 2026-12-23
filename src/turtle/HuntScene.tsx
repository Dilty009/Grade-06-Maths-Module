import { L } from '../lang'
import { spaced } from '../practicals/place-value/zones'
import NameTag from '../three/NameTag'
import Plate from '../three/Plate'
import { Baby } from '../three/Turtle'
import Block, { type Spot } from './Block'
import { digitsOf, endOf, isOdd, lastThree, sidesOf, stepsOf, TIMES, turnsOf, type Divisor, type Hunt } from './divide'

const GOLD = '#ffc422', BROWN = '#7a3b00', TEAL = '#0f7f8c', ORANGE = '#e8682a', GREY = '#8b98a0', PINK = '#d6336c', BLUE = '#2f73d0'
const flat = -Math.PI / 2
const TOP = -1.95
interface Work { n: number; /** Answers given so far. */ at: number; /** The end is known and told. */ told: boolean; from: Spot }

/** 7 and 13: the last digit leaves the number, and what comes out starts the next row. */
function Turns({ divisor, n, at, told, from }: Work & { divisor: Divisor }) {
  const turns = turnsOf(divisor, n), times = TIMES[divisor]!
  const now = Math.min(Math.floor(at / 2), turns.length)
  // Only the last rows stay on the table. The others have moved out at the top.
  const first = Math.max(0, now - 3)
  const size = Math.min(0.86, 4.3 / String(n).length), pitch = turns.length < 3 ? 1.3 : 1.08
  const right = 0.65
  const lefts = (count: number, i: number) => right - (count - i) * size * 1.02
  return (
    <>
      {turns.slice(first, now + 1).map(({ n: number, rest, last, product }, k) => {
        const row = first + k, z = TOP + k * pitch
        const start: Spot = row ? [right - size, z - pitch] : from
        const front = digitsOf(rest), known = at > row * 2
        return (
          <group key={row}>
            {front.map((d, i) => <Block key={i} text={String(d)} at={[lefts(front.length, i), z]} from={start} width={size * 0.94} colour={TEAL} wait={i * 0.05} />)}
            <Block text={String(last)} at={[right + size * 0.75, z]} from={start} width={size * 0.94} colour={ORANGE} wait={0.2} />
            <Plate key={`${number}${known}`} text={known ? `×${times} = ${product}` : `×${times}`} colour={known ? '#ffe3cf' : '#fffaf0'} ink="#b3440f" width={known ? 1.75 : 0.8} height={0.62} position={[right + size * 1.35 + (known ? 0.88 : 0.4), 0.03, z]} rotation-x={flat} />
          </group>
        )
      })}
      {now === turns.length && <Block text={String(endOf(divisor, n))} at={[right - size, TOP + (now - first) * pitch]} from={[right - size, TOP + (now - first - 1) * pitch]} width={1.05} height={0.94} colour={told ? (n % divisor ? GREY : GOLD) : '#ffffff'} ink={told && n % divisor ? '#fff' : BROWN} />}
    </>
  )
}

/** 8: the last three digits come forward, and only they are divided. */
function LastThree({ n, at, told, from }: Work) {
  const digits = digitsOf(n), size = 0.98, forward = at > stepsOf(8, n).length - 2
  const done = at === stepsOf(8, n).length
  const x = (i: number) => (i - (digits.length - 1) / 2) * size * 1.04
  const middle = x(digits.length - 2)
  return (
    <>
      {digits.map((d, i) => {
        const last = i >= digits.length - 3
        return <Block key={i} text={String(d)} at={[x(i), last && forward ? -0.45 : TOP + 0.1]} from={from} width={size * 0.94} colour={last ? ORANGE : forward ? GREY : TEAL} wait={i * 0.05} />
      })}
      {forward && <Plate text={`${lastThree(n)} ÷ 8`} colour="#fffaf0" ink="#b3440f" width={2.2} height={0.66} position={[middle, 0.03, 0.5]} rotation-x={flat} />}
      {done && (
        <>
          <NameTag lines={[L('ඉතිරිය', 'Remainder')]} width={1.5} height={0.56} position={[middle - 0.95, 0.04, 1.5]} rotation-x={flat} />
          <Block text={String(endOf(8, n))} at={[middle + 0.5, 1.5]} from={[middle, 0.5]} width={0.9} colour={told ? (n % 8 ? GREY : GOLD) : '#ffffff'} ink={told && n % 8 ? '#fff' : BROWN} />
        </>
      )}
    </>
  )
}

/** 11: the digits take turns in two rows, odd and even places, and the rows are compared. */
function Sides({ n, at, told, from }: Work) {
  const digits = digitsOf(n), size = Math.min(0.86, 4.1 / digits.length)
  const { oddSum, evenSum, apart } = sidesOf(n)
  const x = (i: number) => (i - (digits.length - 1) / 2) * size * 1.04 + 0.25
  const rows = [{ z: -1.75, colour: PINK, pale: '#fbd3df', name: L('ඔත්තේ ස්ථාන', 'Odd places'), sum: oddSum }, { z: -0.6, colour: BLUE, pale: '#d3e3fb', name: L('ඉරට්ට ස්ථාන', 'Even places'), sum: evenSum }]
  return (
    <>
      {rows.map(({ z, colour, pale, name, sum }, i) => (
        <group key={i}>
          <mesh position={[0, 0.02, z]} receiveShadow><boxGeometry args={[7.5, 0.04, 1]} /><meshLambertMaterial color={at === i ? '#ffffff' : pale} /></mesh>
          <NameTag lines={name.split(' ')} colour="#fffaf0" ink={colour} width={1.3} height={0.84} position={[-3.02, 0.06, z]} rotation-x={flat} />
          <Plate text={at > i ? String(sum) : '?'} colour={at > i ? '#ffe9a3' : '#fffaf0'} ink={colour} width={1.05} height={0.78} position={[3.12, 0.06, z]} rotation-x={flat} />
        </group>
      ))}
      {digits.map((d, i) => <Block key={i} text={String(d)} at={[x(i), rows[isOdd(digits, i) ? 0 : 1].z]} from={from} width={size * 0.94} colour={isOdd(digits, i) ? PINK : BLUE} wait={i * 0.08} />)}
      {at > 1 && <NameTag lines={[L('වෙනස', 'Difference')]} width={1.5} height={0.6} position={[1.75, 0.04, 0.72]} rotation-x={flat} />}
      {at > 2 && <Block text={String(apart)} at={[3.12, 0.72]} from={[3.12, -0.6]} width={1.05} height={0.9} colour={told ? (n % 11 ? GREY : GOLD) : '#ffffff'} ink={told && n % 11 ? '#fff' : BROWN} up />}
    </>
  )
}

interface Props { hunt: Hunt; tested: number[]; work: { n: number; at: number; told: boolean } | null; glow: number | null; onNumber(n: number): void }
export default function HuntScene({ hunt, tested, work, glow, onNumber }: Props) {
  const { numbers, divisor } = hunt
  const perRow = numbers.length > 4 ? Math.ceil(numbers.length / (numbers.length > 8 ? 3 : 2)) : 4
  const rows = Math.ceil(numbers.length / perRow), pitch = Math.min(1.9, 7.6 / perRow), high = 0.74
  const spot = (i: number): Spot => {
    const row = Math.floor(i / perRow), inRow = Math.min(perRow, numbers.length - row * perRow)
    return [((i % perRow) - (inRow - 1) / 2) * pitch, 4.45 - (rows - 1 - row) * high]
  }
  const shown = work && { ...work, from: spot(numbers.indexOf(work.n)) }
  return (
    <>
      <mesh position={[0, 0.015, 4.45 - ((rows - 1) * high) / 2]} receiveShadow><boxGeometry args={[7.8, 0.03, rows * high + 0.1]} /><meshLambertMaterial color="#c98a4b" /></mesh>
      {numbers.map((n, i) => {
        const known = tested.includes(n), yes = n % divisor === 0
        return <Block key={n} text={spaced(n)} at={spot(i)} width={pitch * 0.92} height={high * 0.86} colour={glow === n ? '#ff7a1a' : known ? (yes ? GOLD : GREY) : '#1f8f86'} ink={known && yes && glow !== n ? BROWN : '#fff'} up={work?.n === n || glow === n} onClick={() => onNumber(n)} />
      })}
      {shown && (divisor === 8 ? <LastThree key={shown.n} {...shown} /> : divisor === 11 ? <Sides key={shown.n} {...shown} /> : <Turns key={shown.n} divisor={divisor} {...shown} />)}
      {!shown && <Plate text={`÷ ${divisor}`} colour="#fffaf0" ink={TEAL} width={3} height={1.7} position={[0, 0.03, -0.2]} rotation-x={flat} />}
      <group position={[-3.3, 0, divisor === 11 && work ? 0.9 : -2.35]} rotation-y={0.35}><Baby size={0.95} /></group>
    </>
  )
}
