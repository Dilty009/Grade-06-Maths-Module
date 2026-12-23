/**
 * The subtraction maze of page 17. From the first circled number the way goes from stone to stone, up, down or to a side,
 * and every stone takes its number away. The last stone is always the one at the bottom right, above the way out.
 */
export interface Maze { /** The part under which it is saved. */ id: string; /** Stones along the rows, the first number among them. */ stones: number[]; size: number; start: number; /** What must be left at the way out. */ target: number; /** The way that the book shows. */ shown: number[] }
const maze = (id: string, first: number, target: number, rows: number[][], shown: number[] = []): Maze => ({ id, stones: rows.flat(), size: rows.length, start: rows.flat().indexOf(first), target, shown })

export const MAZES: Maze[] = [
  maze('1', 53, 2, [[53, 9, 10, 17], [20, 1, 20, 18], [13, 15, 19, 6], [7, 7, 20, 1]], [0, 1, 5, 9, 10, 11, 15]),
  maze('2', 84, 15, [[17, 8, 11, 14], [5, 1, 17, 10], [3, 14, 19, 6], [84, 13, 20, 17]]),
  maze('3', 87, 5, [[87, 19, 17, 20], [9, 16, 4, 11], [17, 17, 8, 12], [19, 10, 1, 10]]),
  maze('4', 114, 18, [[17, 16, 1, 12], [114, 10, 15, 5], [18, 16, 3, 16], [2, 17, 12, 8]]),
  maze('5', 116, 13, [[4, 20, 6, 4], [9, 15, 19, 16], [116, 7, 17, 5], [12, 10, 17, 6]]),
  maze('6', 365, 83, [[12, 26, 29, 13, 54], [83, 43, 23, 14, 46], [365, 18, 32, 27, 37], [64, 52, 46, 11, 25], [43, 67, 39, 28, 5]]),
  maze('7', 257, 93, [[38, 46, 13, 22, 63], [16, 29, 34, 38, 17], [7, 35, 16, 23, 29], [257, 14, 19, 22, 17], [52, 11, 37, 46, 4]]),
]

export const lastOf = ({ size }: Maze) => size * size - 1
/** What is left after this way. */
export const leftAfter = ({ stones }: Maze, path: number[]) => path.slice(1).reduce((left, i) => left - stones[i], stones[path[0]])
export const isNext = ({ size }: Maze, a: number, b: number) => Math.abs((a % size) - (b % size)) + Math.abs(Math.floor(a / size) - Math.floor(b / size)) === 1
export const isOut = (maze: Maze, path: number[]) => path.at(-1) === lastOf(maze) && leftAfter(maze, path) === maze.target

const found = new Map<Maze, number[][]>()
/** All right ways, the shortest first. Some mazes have more than one. */
export function waysOut(maze: Maze): number[][] {
  const known = found.get(maze)
  if (known) return known
  const all: number[][] = []
  const go = (path: number[], left: number) => {
    if (left < maze.target) return
    if (path.at(-1) === lastOf(maze)) return void (left === maze.target && all.push(path))
    maze.stones.forEach((n, i) => { if (isNext(maze, path.at(-1)!, i) && !path.includes(i)) go([...path, i], left - n) })
  }
  go([maze.start], maze.stones[maze.start])
  all.sort((a, b) => a.length - b.length)
  found.set(maze, all)
  return all
}
/** The next stone of a right way, or how much of the way so far is good. */
export function hintFor(maze: Maze, path: number[]): { next: number } | { back: number } {
  for (let good = path.length; ; good--) {
    const way = waysOut(maze).find((w) => path.slice(0, good).every((s, i) => w[i] === s))
    if (way) return good === path.length ? { next: way[good] } : { back: path[good - 1] }
  }
}
