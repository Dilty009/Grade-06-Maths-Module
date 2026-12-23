import { L } from '../lang'
import { COUNTRIES, levelsIn } from '../countries'
import { GRAND } from '../grand'
import { ACTIVITIES } from '../practicals/catalog'
import type { Progress } from './types'

/** Made-up children for trial mode, so that the teacher's page has something to show. */
export const SAMPLE_NAMES = ['දිමුතු', 'කවිඳු', 'ෆාතිමා', 'අර්ජුන්', 'නෙත්මි', 'දිනුක', 'රිෂාඩ්', 'තරුෂි', 'ප්‍රවීන්', 'හසිනි', 'යොහාන්', 'කාවින්දි']
const IN_ENGLISH = ['Dimuthu', 'Kavindu', 'Fathima', 'Arjun', 'Nethmi', 'Dinuka', 'Rishad', 'Tharushi', 'Praveen', 'Hasini', 'Yohan', 'Kavindi']
/** A made-up child's name as the chosen medium writes it. Other names stay as they are. */
export function sampleName(saved: string) {
  // The first child had another name before. Devices that tried the app then still have it saved.
  const name = saved === 'සඳුනි' ? SAMPLE_NAMES[0] : saved
  return L(name, IN_ENGLISH[SAMPLE_NAMES.indexOf(name)] ?? name)
}

const ALL = ACTIVITIES.reduce((sum, a) => sum + a.parts.length, 0)
/** Levels done, days since the last one, how easily it goes (0 to 1), and whether the grand challenge is won. The first child is the visitor, who starts afresh. */
const SAMPLES = [null, [74, 0, 0.8], [ALL, 0, 0.95], [41, 2, 0.6], [96, 0, 0.85], [23, 1, 0.12], [60, 3, 0.75], [ALL, 0, 0.9, true], [17, 11, 0.7], [52, 1, 0.8], [35, 8, 0.65], null] as const

const SHELL = [['turtle-1', '1'], ['turtle-1', '2'], ['turtle-3', '1'], ['turtle-2', '1'], ['turtle-2', '2'], ['turtle-2', '3'], ['turtle-3', '2']]

export function sampleProgress(child: number, now: Date): Progress[] {
  const sample = SAMPLES[child]
  if (!sample) return []
  const [done, away, ease, champion] = sample
  // Those who have come far have also visited the turtle.
  const puzzles = SHELL.slice(0, Math.max(0, Math.floor((done - 40) / 12))).map(([practical, part], i): Progress => ({
    practical, part, stars: 1, mistakes: 0, feeling: 0, updatedAt: new Date(now.getTime() - away * 86_400_000 - (i + 1) * 9 * 3_600_000).toISOString(),
  }))
  const levels = ACTIVITIES.flatMap((a) => a.parts.map((p) => ({ a, p }))).slice(0, done).map(({ a, p }, i): Progress => {
    // The same every time, but scattered.
    const luck = (Math.abs(Math.sin((child + 1) * 91.7 + i * 47.3)) * 1000) % 1
    const stars = luck < ease ? 3 : luck < ease + (1 - ease) / 2 ? 2 : 1
    return {
      practical: a.id, part: p.id, stars, mistakes: (3 - stars) * 3 + Math.floor(luck * 2), feeling: stars + 2 - (luck > 0.9 ? 1 : 0) - (stars === 1 ? 1 : 0),
      updatedAt: new Date(now.getTime() - away * 86_400_000 - (done - 1 - i) * 5 * 3_600_000).toISOString(),
    }
  })
  // A country with every level finished is also won.
  const at = new Date(now.getTime() - away * 86_400_000 - 3_600_000).toISOString()
  const wins = [...COUNTRIES.filter((c) => { const { done, of } = levelsIn(c.lessons, levels); return done === of }).map((c) => c.final), ...(champion ? [GRAND] : [])]
  return [...levels, ...puzzles, ...wins.map((practical): Progress => ({ practical, part: '1', stars: ease > 0.85 ? 3 : 2, feeling: 0, updatedAt: at }))]
}
