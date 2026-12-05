// @vitest-environment jsdom

import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
} from 'vitest'

import {
  STORAGE_KEY,
  RESET_MARKER_KEY,
  saveProgress,
  resetProgress,
  loadProgressState,
} from '../../src/engine/progress'

const missions = [
  { id: 'password-security', status: 'available' },
  { id: 'phishing-detection', status: 'available' },
  { id: 'log-analysis', status: 'available' },
]

describe('Progress reset marker protection', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => localStorage.clear())

  it('preserves the reset marker when the progress key is deleted', () => {
    const reset = resetProgress(missions)

    expect(reset.success).toBe(true)
    expect(localStorage.getItem(RESET_MARKER_KEY)).not.toBeNull()

    localStorage.removeItem(STORAGE_KEY)

    const loaded = loadProgressState(missions)

    expect(loaded.progress.completedMissionIds).toEqual([])
    expect(loaded.progress.resetVersion).toBe(reset.progress.resetVersion)
    expect(loaded.progress.resetId).toBe(reset.progress.resetId)
  })

  it('rejects stale progress after the main progress key is deleted', () => {
    const reset = resetProgress(missions)

    const staleProgress = {
      completedMissionIds: ['password-security'],
      completedAt: { 'password-security': 123456789 },
      resetVersion: reset.progress.resetVersion - 1,
      resetId: 'old-reset',
    }

    localStorage.removeItem(STORAGE_KEY)

    expect(saveProgress(staleProgress, missions)).toBe(false)
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('retains the current reset identity after deleting progress storage', () => {
    const reset = resetProgress(missions)

    localStorage.removeItem(STORAGE_KEY)

    const loaded = loadProgressState(missions)

    expect(loaded.progress.resetVersion).toBe(reset.progress.resetVersion)
    expect(loaded.progress.resetId).toBe(reset.progress.resetId)
  })

  it('restores legitimate progress from the current reset generation', () => {
    const reset = resetProgress(missions)

    const currentProgress = {
      completedMissionIds: ['password-security'],
      completedAt: { 'password-security': 123456789 },
      resetVersion: reset.progress.resetVersion,
      resetId: reset.progress.resetId,
    }

    localStorage.removeItem(STORAGE_KEY)

    expect(saveProgress(currentProgress, missions)).toBe(true)

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY))

    expect(stored.completedMissionIds).toEqual(['password-security'])
    expect(stored.resetVersion).toBe(reset.progress.resetVersion)
    expect(stored.resetId).toBe(reset.progress.resetId)
  })
})
