import { describe, expect, it } from 'vitest'
import { truncatePreview } from './navigator.ts'

describe('truncatePreview', () => {
  it('collapses whitespace before displaying a preview', () => {
    expect(truncatePreview('  hello\n\nworld  ')).toBe('hello world')
  })

  it('adds an ellipsis without exceeding the requested length', () => {
    expect(truncatePreview('abcdefghij', 6)).toBe('abcde…')
  })
})
