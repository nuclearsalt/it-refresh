import type { Scenario } from '../types'
import { macSlow } from './mac-slow'
import { macDiskFull } from './mac-disk-full'
import { macAppError } from './mac-app-error'
import { macShutdowns } from './mac-shutdowns'
import { wifiDrops } from './wifi-drops'
import { netCantReach } from './net-cant-reach'
import { printerOffline } from './printer-offline'
import { netAllDown } from './net-all-down'
import { wsMissingEmail } from './ws-missing-email'
import { wsDriveSync } from './ws-drive-sync'
import { wsCalendar } from './ws-calendar'
import { wsBrowserSlow } from './ws-browser-slow'

export const scenarios: Scenario[] = [macSlow, macDiskFull, macAppError, macShutdowns, wifiDrops, netCantReach, printerOffline, netAllDown, wsMissingEmail, wsDriveSync, wsCalendar, wsBrowserSlow]

export function getScenario(id: string): Scenario | undefined {
  return scenarios.find(s => s.id === id)
}
