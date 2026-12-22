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
