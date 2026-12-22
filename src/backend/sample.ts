import { L } from '../lang'
import { ACTIVITIES } from '../practicals/catalog'
import type { Progress } from './types'

/** Made-up children for trial mode, so that the teacher's page has something to show. */
export const SAMPLE_NAMES = ['සඳුනි', 'කවිඳු', 'ෆාතිමා', 'අර්ජුන්', 'නෙත්මි', 'දිනුක', 'රිෂාඩ්', 'තරුෂි', 'ප්‍රවීන්', 'හසිනි', 'යොහාන්', 'කාවින්දි']
const IN_ENGLISH = ['Sanduni', 'Kavindu', 'Fathima', 'Arjun', 'Nethmi', 'Dinuka', 'Rishad', 'Tharushi', 'Praveen', 'Hasini', 'Yohan', 'Kavindi']
/** A made-up child's name as the chosen medium writes it. Other names stay as they are. */
export const sampleName = (name: string) => L(name, IN_ENGLISH[SAMPLE_NAMES.indexOf(name)] ?? name)

/** Levels done, days since the last one, and how easily it goes (0 to 1). The first child is the visitor, who starts afresh. */
const SAMPLES = [null, [74, 0, 0.8], [118, 0, 0.95], [41, 2, 0.6], [96, 0, 0.85], [23, 1, 0.12], [60, 3, 0.75], [131, 0, 0.9], [17, 11, 0.7], [52, 1, 0.8], [35, 8, 0.65], null] as const

export function sampleProgress(child: number, now: Date): Progress[] {
  const sample = SAMPLES[child]
  if (!sample) return []
  const [done, away, ease] = sample
  return ACTIVITIES.flatMap((a) => a.parts.map((p) => ({ a, p }))).slice(0, done).map(({ a, p }, i) => {
    // The same every time, but scattered.
    const luck = (Math.abs(Math.sin((child + 1) * 91.7 + i * 47.3)) * 1000) % 1
    const stars = luck < ease ? 3 : luck < ease + (1 - ease) / 2 ? 2 : 1
    return {
      practical: a.id, part: p.id, stars, mistakes: (3 - stars) * 3 + Math.floor(luck * 2), feeling: stars + 2 - (luck > 0.9 ? 1 : 0) - (stars === 1 ? 1 : 0),
      updatedAt: new Date(now.getTime() - away * 86_400_000 - (done - 1 - i) * 5 * 3_600_000).toISOString(),
    }
  })
}
