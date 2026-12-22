export const divides = (d: number, n: number) => n % d === 0
export const factorsOf = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => divides(d, n))
/** The ways to lay n things in a rectangle, turned ones left out. */
export const pairsOf = (n: number) => factorsOf(n).filter((d) => d * d <= n).map((d): [number, number] => [d, n / d])
export const digitsOf = (n: number) => [...String(n)].map(Number)
export const sumOf = (n: number) => digitsOf(n).reduce((a, b) => a + b, 0)
/** Digits added again and again until one is left. */
export const indexOf = (n: number): number => (n < 10 ? n : indexOf(sumOf(n)))
export const added = (n: number) => `${digitsOf(n).join('+')} = ${sumOf(n)}`
/** 2526 → "2+5+2+6 = 15", "1+5 = 6" */
export const working = (n: number): string[] => (n < 10 ? [] : [added(n), ...working(sumOf(n))])
