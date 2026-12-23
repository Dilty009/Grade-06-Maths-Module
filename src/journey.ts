import { readJson, writeJson } from './lib/storage'

/** What the map has already celebrated with this child: opened countries and stamps, by country number. Kept on the device. */
interface Journey { opened: number[]; stamps: number[]; /** Islands seen to open. */ isles: string[]; /** Lessons whose treasure chest was opened. */ chests: string[]; /** The turtle has been met. */ turtle: boolean; /** Cells of its shell seen to light up. */ cells: number[] }
const key = (userId: string) => `g6.journey.${userId}`

export const readJourney = (userId: string) => ({ opened: [1], stamps: [], isles: [], chests: [], turtle: false, cells: [], ...readJson<Partial<Journey>>(key(userId), {}) }) as Journey
export const saveJourney = (userId: string, change: Partial<Journey>) => writeJson(key(userId), { ...readJourney(userId), ...change })
