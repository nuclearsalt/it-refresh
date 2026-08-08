import type { Course } from '../types'
import { sliceThePie } from './slice-the-pie'

export const courses: Course[] = [sliceThePie]

export function getCourse(id: string): Course | undefined {
  return courses.find(c => c.id === id)
}
