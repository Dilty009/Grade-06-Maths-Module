import { L } from '../lang'
export function Stars({ count, big }: { count: number; big?: boolean }) {
  return (
    <span className={big ? 'stars big' : 'stars'} role="img" aria-label={L(`තරු ${count}/3`, `${count} of 3 stars`)}>
      {[1, 2, 3].map((n) => (
        <svg key={n} viewBox="0 0 24 24" className={n <= count ? 'on' : ''} aria-hidden="true">
          <path d="M12 2.2l3 6.3 6.9.9-5 4.8 1.2 6.8L12 17.7 5.9 21l1.2-6.8-5-4.8 6.9-.9z" strokeLinejoin="round" />
        </svg>
      ))}
    </span>
  )
}

// The student book asks children to rate themselves with five faces.
export const FACES = [L('තාම තේරුණේ නැහැ', 'I do not understand it yet'), L('ටිකක් අමාරුයි', 'It is a bit hard'), L('සාමාන්‍යයි', 'It is all right'), L('හොඳට තේරුණා', 'I understood it well'), L('ගොඩක් ලේසියි!', 'It is very easy!')]
const MOUTHS = ['M7.5 17.2q4.5-4.6 9 0', 'M8 16.4q4-2.2 8 0', 'M8 15.8h8', 'M7.8 14.8q4.2 3 8.4 0', 'M7 14q5 6.4 10 0z']

export function Face({ level }: { level: number }) {
  return (
    <svg viewBox="0 0 24 24" className={`face l${level}`} aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" />
      <g className="eyes"><circle cx="8.4" cy="9.6" r="1.4" /><circle cx="15.6" cy="9.6" r="1.4" /></g>
      <path d={MOUTHS[level - 1]} />
    </svg>
  )
}
