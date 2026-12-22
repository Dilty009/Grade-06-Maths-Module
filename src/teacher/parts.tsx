import { L } from '../lang'
import type { Trouble } from './summary'

export const Icon = ({ name }: { name: keyof typeof ICONS }) => <svg viewBox="0 0 24 24" className="ico" aria-hidden="true"><path d={ICONS[name]} /></svg>
const ICONS = {
  home: 'M4 11l8-7 8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.500a.5.5 0 0 1-.5-.5z',
  book: 'M12 6.500C10 5 7 4.500 4 4.500v13.500c3 0 6 .5 8 2 2-1.500 5-2 8-2V4.500c-3 0-6 .5-8 2zM12 6.500V20',
  people: 'M9 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 2.500-6 6.500-6s6.500 2 6.500 6M16 11.500a3 3 0 1 0-1-5.800M17.500 14.200c2.700.5 4 2.500 4 5.800',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
}

export const Bar = ({ value, label }: { value: number; label: string }) => (
  <span className="bar" role="img" aria-label={`${label} ${value}%`}><i style={{ width: `${value}%` }} /></span>
)

/** A round progress mark with the number inside. */
export const Ring = ({ value }: { value: number }) => (
  <span className="ring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" /><circle className="on" cx="22" cy="22" r="18" pathLength="100" strokeDasharray={`${value} 100`} /></svg><b>{value}%</b></span>
)

const TINTS = ['#0d7c86', '#b4532a', '#6a4fb3', '#2f7d3b', '#b03a6b', '#33669f']
/** The first letter with its vowel signs, and with the letter joined to it, as in ප්‍ර. */
function initial(name: string) {
  const [first = '', second = ''] = Array.from(new Intl.Segmenter('si').segment(name), (s) => s.segment)
  return first.endsWith('\u200d') ? first + second : first
}
export const Avatar = ({ name, number }: { name: string; number: number }) => (
  <span className="avatar" style={{ background: TINTS[number % TINTS.length] }} aria-hidden="true">{initial(name)}</span>
)

export const lastPlayed = (away: number | null) =>
  away === null ? L('තාම පටන් ගත්තේ නැහැ', 'Has not started yet') : away === 0 ? L('අද ආවා', 'Came today') : away === 1 ? L('ඊයේ ආවා', 'Came yesterday') : L(`දවස් ${away}කට කලින් ආවා`, `Came ${away} days ago`)

export const reason = (trouble: Trouble) =>
  trouble.kind === 'stuck' ? L(`හිරවෙලා: ${trouble.at.title} · ${trouble.at.level}`, `Stuck: ${trouble.at.title} · ${trouble.at.level}`) : trouble.kind === 'away' ? L(`දවස් ${trouble.days}ක් ආවේ නැහැ`, `Has not come for ${trouble.days} days`) : L('තාම පටන් ගත්තේ නැහැ', 'Has not started yet')
