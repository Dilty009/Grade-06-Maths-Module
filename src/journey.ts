import { readJson, writeJson } from './lib/storage'

/** What the map has already celebrated with this child: opened countries and stamps, by country number. Kept on the device. */
interface Journey { opened: number[]; stamps: number[] }
const key = (userId: string) => `g6.journey.${userId}`

export const readJourney = (userId: string) => readJson<Journey>(key(userId), { opened: [1], stamps: [] })
export const saveJourney = (userId: string, change: Partial<Journey>) => writeJson(key(userId), { ...readJourney(userId), ...change })
