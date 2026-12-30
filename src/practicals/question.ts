import { L } from '../lang'

/** One thing to find out. It is typed as a number or chosen from a list. */
export interface Step {
  /** Replaces the question's heading while this step is open. */
  ask?: string
  before?: string
  after?: string
  answer?: number
  /** For the parts of a time or a date. `may`: a 0 can be typed in front. `must`: it is written with two digits, as on p. 117-118 of the book. */
  zeros?: 'may' | 'must'
  /** For questions about the child, where any sensible number is right. */
  fits?(n: number): boolean
  options?: string[]
  /** Things to choose several of. `right` lists them all. */
  pick?: string[]
  /** All the options that are right. */
  right?: string[]
  hint: string
  /** Said once it is right. */
  praise: string
}
export interface Question { text: string; steps: Step[] }

export const isRight = (step: Step, given: number | string) => (typeof given === 'string' ? !!step.right?.includes(given) : step.fits ? step.fits(given) : given === step.answer)

/** Said when the number is right but its 0 in front is missing. That is not a mistake in the number, so it costs no star. */
export const missingZero = (step: Step, typed: string) => (step.zeros === 'must' && typed.length < 2 ? L('ගණන නිවැරදියි! එහෙත් මෙහි දී ඉලක්කම් දෙකකින් ලිවිය යුතු ය. මුලට 0ක් යොදා ලියන්න', 'The number is right! But here it is written with two digits. Put a 0 in front') : undefined)

/** A number to type. */
export const pad = (ask: string, before: string, answer: number, hint: string, praise: string, after?: string): Step => ({ ask, before, answer, hint, praise, after })
/** One answer to choose. */
export const choose = (ask: string, options: string[], right: string | string[], hint: string, praise: string): Step => ({ ask, options, right: [right].flat(), hint, praise })
/** Everything that fits. */
export const pick = (ask: string, items: (number | string)[], fits: (n: number) => boolean, hint: string, praise: string): Step => ({ ask, pick: items.map(String), right: items.filter((i) => fits(Number(i))).map(String), hint, praise })
/** A question of one step. */
export const one = (step: Step): Question => ({ text: step.ask!, steps: [step] })
