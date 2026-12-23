import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { feel, play, setMuted } from './sound'

const motor = vi.fn()
beforeEach(() => {
  motor.mockClear()
  setMuted(false)
  vi.stubGlobal('navigator', { vibrate: motor })
})
afterEach(() => vi.unstubAllGlobals())

test('answers are felt, taps and fireworks are not', () => {
  play('right')
  play('wrong')
  expect(motor).toHaveBeenCalledTimes(2)
  expect(motor.mock.calls[0]).not.toEqual(motor.mock.calls[1])
  play('tap')
  play('boom')
  expect(motor).toHaveBeenCalledTimes(2)
})

test('the sound button also stops the vibration', () => {
  setMuted(true)
  expect(motor).toHaveBeenLastCalledWith(0)
  motor.mockClear()
  play('right')
  feel('chest')
  expect(motor).not.toHaveBeenCalled()
})

test('a phone that cannot vibrate is left alone', () => {
  vi.stubGlobal('navigator', {})
  expect(() => { play('right'); feel('medal'); setMuted(true) }).not.toThrow()
})
