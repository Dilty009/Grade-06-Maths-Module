import { create } from 'zustand'
import { still } from '../lib/motion'
import { play } from '../lib/sound'
import { useWorld } from '../three/world'

/** Clouds that close over the screen while one island is swapped for another. */
export const useTravel = create<{ clouds: 'closing' | 'opening' | null }>(() => ({ clouds: null }))

/** `silent` is for a trip that starts by itself: before the first touch a browser keeps sounds back and plays them later. */
export function travel(change: () => void, dive = false, silent = false) {
  if (still) return change()
  if (useTravel.getState().clouds === 'closing') return
  if (!silent) play('whoosh')
  useTravel.setState({ clouds: 'closing' })
  useWorld.setState({ diving: dive })
  setTimeout(() => {
    change()
    useWorld.setState({ diving: false })
    // Give the new island a moment to be built behind the clouds.
    setTimeout(() => {
      useTravel.setState({ clouds: 'opening' })
      setTimeout(() => {
        if (useTravel.getState().clouds === 'opening') useTravel.setState({ clouds: null })
      }, 900)
    }, 160)
  }, 620)
}
