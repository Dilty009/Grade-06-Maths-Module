import { readJson, writeJson } from './lib/storage'

/** What the map has already celebrated with this child: opened countries and stamps, by country number. Kept on the device. */
export interface Journey { opened: number[]; stamps: number[]; /** Islands seen to open. */ isles: string[]; /** Lessons whose treasure chest was opened. */ chests: string[]; /** The turtle has been met. */ turtle: boolean; /** Cells of its shell seen to light up. */ cells: number[]; /** The turtle has given its golden shell. */ golden: boolean; /** The end of the world of maths: the lit islands, the palace and the crowning have been seen. */ lights: boolean; palace: boolean; crowned: boolean; /** Planets, by number, to which the spaceship has brought the child. */ flown: number[] }
const key = (userId: string) => `g6.journey.${userId}`

export const readJourney = (userId: string) => ({ opened: [1], stamps: [], isles: [], chests: [], turtle: false, cells: [], golden: false, lights: false, palace: false, crowned: false, flown: [], ...readJson<Partial<Journey>>(key(userId), {}) }) as Journey
export const saveJourney = (userId: string, change: Partial<Journey>) => writeJson(key(userId), { ...readJourney(userId), ...change })
