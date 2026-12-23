import { FULL, FULL_BOX } from './paths'

export const CLASS_NAME = 'The Maths Class'
export const TAG = '#themathsclz'

/** The logo takes the colour of the text around it. Its owner uses it in black and in white. */
export const Logo = () => <svg className="logo" viewBox={`0 0 ${FULL_BOX.join(' ')}`} role="img" aria-label={CLASS_NAME}>{Object.values(FULL).map((d) => <path key={d} d={d} fillRule="evenodd" />)}</svg>
