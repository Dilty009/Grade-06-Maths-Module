import type { Backend } from './types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_KEY as string | undefined

export const backend: Backend =
  url && key
    ? (await import('./supabase')).createSupabaseBackend(url, key)
    : (await import('./local')).localBackend
