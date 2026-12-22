import { factorsOf } from '../factors/numbers'

export const isOdd = (n: number) => n % 2 === 1
export const isPrime = (n: number) => factorsOf(n).length === 2
export const isComposite = (n: number) => factorsOf(n).length > 2
export const isSquare = (n: number) => Number.isInteger(Math.sqrt(n))
export const triangular = (k: number) => (k * (k + 1)) / 2
export const isTriangular = (n: number) => Array.from({ length: n }, (_, k) => triangular(k + 1)).includes(n)
export const upTo = (n: number, from = 1) => Array.from({ length: n - from + 1 }, (_, i) => from + i)
export const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)
/** The first terms of 2, 4, 6… and of 1, 3, 5… */
export const evens = (k: number) => upTo(k).map((i) => 2 * i)
export const odds = (k: number) => upTo(k).map((i) => 2 * i - 1)
/** A = 1 … Z = 26 */
export const letter = (n: number) => String.fromCharCode(64 + n)
