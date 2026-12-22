import { expect, it } from 'vitest'
import { readArrival } from './arrival'

it('tells the links in our emails apart', () => {
  expect(readArrival('')).toBeNull()
  expect(readArrival('#access_token=a&refresh_token=b&type=signup')).toBe('confirmed')
  expect(readArrival('#access_token=a&refresh_token=b&type=recovery')).toBe('recovery')
  expect(readArrival('#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired')).toBe('expired')
})
