import type { Course } from '../types'
import { sliceThePie } from './slice-the-pie'
import { networkPaths } from './network-paths'
import { sixStep } from './six-step'
import { triage } from './triage'

export const courses: Course[] = [sliceThePie, networkPaths, sixStep, triage]

export function getCourse(id: string): Course | undefined {
  return courses.find(c => c.id === id)
}
