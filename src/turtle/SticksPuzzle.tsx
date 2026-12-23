import { L } from '../lang'
import { play } from '../lib/sound'
import Pad from '../practicals/operations/Pad'
import { AT_PLACES, spaced } from '../practicals/place-value/zones'
import Practical from '../practicals/Practical'
import { Asking, Message } from '../practicals/round'
import { nameOf, placesOf, STICKS, stepsOf, valueOf } from './multiply'
import SticksScene from './SticksScene'
import { useKept, usePuzzle, type PuzzleProps } from './usePuzzle'
import Won from './Won'

const NAME = L('ජපන් කෝටු', 'Japanese sticks')

/** Multiplying with sticks: every digit is a bundle, and where bundles cross the crossings are counted. */
export default function SticksPuzzle({ part, onExit, onNext }: PuzzleProps) {
  const product = STICKS.find((p) => p.id === part)!
  const { a, b, page } = product
  const places = placesOf(product), steps = stepsOf(product)
  const [at, setAt] = useKept(`turtle-7.${part}`, 0)
  const round = usePuzzle('turtle-7', part, at < 2 ? L('ඉලක්කමක් ගානේ කෝටු මිටියක්', 'A bundle of sticks for every digit') : L('කෝටු කැපෙන තැන් ගණන් කරන්න', 'Count where the sticks cross'))
  const step = steps[at]
  const counted = steps.slice(0, at).filter((s) => s.kind === 'count').length
  const place = step && 'place' in step ? places[step.place] : null
  const values = [...places].reverse().map(valueOf)
  const sum = values.map(spaced).join(' + ')

  const next = (text: string, button: Element, size: 1 | 2 = 1) => { setAt(at + 1); round.hit(text, size, button) }
  const lay = () => {
    play('deal')
    setAt(at + 1)
    round.say(at ? L('කෝටු කැපෙන තැන් ගණන් කරන්න', 'Count where the sticks cross') : L('දැන් අනිත් සංඛ්‍යාව, අනිත් පැත්තට', 'Now the other number, the other way'))
  }
  const enter = (n: number, button: Element) => {
    if (step.kind === 'count') {
      const { count, crossings, power } = place!
      const parts = crossings.map((c) => `${c.a} × ${c.b} = ${c.a * c.b}`)
      if (n !== count) return round.slip(crossings.some((c) => !c.a || !c.b) ? L('0ට තියෙන්නේ කඩ ඉරක්. ඒක කැපෙන තැන් ගණන් කරන්නේ නැහැ', 'The broken line stands for 0. Its crossings are not counted')
        : crossings.length > 1 ? L(`තැන් ${crossings.length}ක් තියෙනවා: ${parts.join(', ')}. ඒවා එකතු කරන්න`, `There are ${crossings.length} groups: ${parts.join(', ')}. Add them`) : L(`කෝටු ${crossings[0].a}ක් කෝටු ${crossings[0].b}ක් එක්ක කැපෙනවා`, `${crossings[0].a} sticks cross ${crossings[0].b} sticks`))
      return next(product.guided && power ? L(`හරි! ${count}යි`, `Right! ${count}`) : L(`හරි! ${AT_PLACES[power]} ${count}යි, ඒ කියන්නේ ${spaced(valueOf(place!))}`, `Right! ${count} at the ${AT_PLACES[power]} makes ${spaced(valueOf(place!))}`), button)
    }
    if (step.kind === 'value') {
      const { power, count } = place!
      if (n !== valueOf(place!)) return round.slip(L(`එක බල්බ් එකක අගය ${spaced(10 ** power)}යි. බල්බ් ${count}යි`, `One bulb is worth ${spaced(10 ** power)}. There are ${count}`))
      return next(L(`හරි! ${count} × ${spaced(10 ** power)} = ${spaced(n)}`, `Right! ${count} × ${spaced(10 ** power)} = ${spaced(n)}`), button)
    }
    if (n !== a * b) return round.slip(L('ස්ථානයෙන් ස්ථානයට එකතු කරලා ආයේ බලන්න', 'Add place by place and look again'))
    next(L(`${nameOf(product)} = ${spaced(n)}!`, `${nameOf(product)} = ${spaced(n)}!`), button, 2)
  }
  return (
    <Practical label={NAME} page={page} onExit={onExit} scene={<SticksScene key={part} product={product} laid={Math.min(at, 2)} counted={counted} asked={place?.power ?? null} />}>
      {round.done ? (
        <Won puzzle="turtle-7" title={`${nameOf(product)} = ${spaced(a * b)}`} onExit={onExit} onNext={onNext}>
          <p className="chain">{sum} = {spaced(a * b)}</p>
          <p>{L('ජපන් ජාතිකයෝ පාවිච්චි කරපු ක්‍රමයක් නිසා මේකට කියන්නේ ජපන් ගුණන ක්‍රමය කියලා.', 'The Japanese used this way to multiply, so it is called the Japanese method.')}</p>
        </Won>
      ) : (
        <div className="quiz magic zero">
          <Asking of={Math.min(at, steps.length - 1)} round={round}>
          <h2>{!step ? `${nameOf(product)} = ${spaced(a * b)}` : place ? (step.kind === 'count' ? L(`${AT_PLACES[place.power]} කැපෙන තැන් කීයද?`, `How many crossings at the ${AT_PLACES[place.power]}?`) : L(`${AT_PLACES[place.power]} ${place.count}යි. අගය කීයද?`, `${place.count} at the ${AT_PLACES[place.power]}. What is the value?`)) : step.kind === 'sum' ? L('දැන් ඔක්කොම එකතු කරමු', 'Now add them all') : `${nameOf(product)} = ?`}</h2>
          {step?.kind === 'sum' && <p className="chain">{sum}</p>}
          <Message round={round} />
          {!step ? <><button className="main" onClick={round.finish}>{L('කැස්බෑවාට පෙන්නමු', 'Show the turtle')}</button><button className="quiet" onClick={() => { play('whoosh'); setAt(0); round.say(' ') }}>{L('මුල ඉඳන්', 'Start again')}</button></>
            : step.kind === 'lay' ? <button className="main" onClick={lay}>{L(`${at ? b : a}ට කෝටු තියන්න`, `Lay the sticks for ${at ? b : a}`)}</button>
              : <Pad key={at} before={step.kind === 'sum' ? `${nameOf(product)} =` : step.kind === 'value' ? `${place!.count} × ${spaced(10 ** place!.power)} =` : ''} onEnter={enter} />}
          </Asking>
        </div>
      )}
    </Practical>
  )
}
