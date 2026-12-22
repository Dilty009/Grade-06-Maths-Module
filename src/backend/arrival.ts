/** How the page was opened, when that was by a link in one of our emails. */
export type Arrival = 'confirmed' | 'recovery' | 'expired' | null

/** Reads what the login server adds to the address behind a # sign. */
export function readArrival(hash: string): Arrival {
  const said = new URLSearchParams(hash.replace(/^#/, ''))
  if (said.has('error') || said.has('error_code')) return 'expired'
  if (!said.has('access_token')) return null
  return said.get('type') === 'recovery' ? 'recovery' : 'confirmed'
}
