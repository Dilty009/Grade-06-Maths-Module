import type { Backend } from './types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_KEY as string | undefined

// Test versions of the site keep everything on the device, so that trying something out never touches real children's results.
const testSite = location.hostname.endsWith('.vercel.app') && location.hostname !== 'grade-06-maths-module.vercel.app'

export const backend: Backend =
  url && key && !testSite
    ? (await import('./supabase')).createSupabaseBackend(url, key)
    : (await import('./local')).localBackend
