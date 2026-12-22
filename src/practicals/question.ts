/** One thing to find out. It is typed as a number or chosen from a list. */
export interface Step {
  /** Replaces the question's heading while this step is open. */
  ask?: string
  before?: string
  after?: string
  answer?: number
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

/** A number to type. */
export const pad = (ask: string, before: string, answer: number, hint: string, praise: string, after?: string): Step => ({ ask, before, answer, hint, praise, after })
/** One answer to choose. */
export const choose = (ask: string, options: string[], right: string | string[], hint: string, praise: string): Step => ({ ask, options, right: [right].flat(), hint, praise })
/** Everything that fits. */
export const pick = (ask: string, items: (number | string)[], fits: (n: number) => boolean, hint: string, praise: string): Step => ({ ask, pick: items.map(String), right: items.filter((i) => fits(Number(i))).map(String), hint, praise })
/** A question of one step. */
export const one = (step: Step): Question => ({ text: step.ask!, steps: [step] })
