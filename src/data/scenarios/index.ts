import type { Scenario } from '../types'
import { macSlow } from './mac-slow'
import { macDiskFull } from './mac-disk-full'
import { macAppError } from './mac-app-error'
import { macShutdowns } from './mac-shutdowns'

export const scenarios: Scenario[] = [macSlow, macDiskFull, macAppError, macShutdowns]

export function getScenario(id: string): Scenario | undefined {
  return scenarios.find(s => s.id === id)
}
