import type { Scenario } from '../types'

export const wifiDrops: Scenario = {
  id: 'wifi-drops', number: 5, title: '"Wi-Fi keeps dropping in the annex"', domain: 'network',
  reporter: { name: 'Sam', dept: 'Finance', techComfort: 'medium' },
  openingMessage: "Every time I work from the annex conference room my Wi-Fi drops every few minutes. My laptop's fine at my desk. It made me look terrible on a client call.",
  urgency: null, twist: null,
  groundTruth: {
    rootCause: 'The annex access point is failing (rebooting itself intermittently). Every device in that room drops; the rest of the building is unaffected.',
    facts: [
      { revealedBy: 'Asking if it happens anywhere besides the annex', fact: 'Only the annex. Their desk and home are rock solid.' },
      { revealedBy: 'Asking whether colleagues in the annex see it too', fact: 'Yes — two coworkers joked the annex is "cursed". Everyone drops at roughly the same moments.' },
      { revealedBy: 'Asking what the Wi-Fi icon shows when it drops', fact: 'The network disappears from the list entirely for a minute, then comes back.' },
    ],
    redHerrings: ['Sam recently updated macOS and assumes the update broke their Wi-Fi'],
    resolutionPath: 'Everyone drops, one location, network vanishes entirely → the room\'s access point, not any laptop. Workaround: use another room or wired dock for important calls. Fix: power-cycle the AP; if it keeps failing, escalate to the network vendor/MSP for replacement.',
    escalation: 'If the AP fails again after power-cycle, escalate to the network vendor with the pattern (all users, that room only, AP disappearing) — do not keep tinkering with laptops.',
    rubric: {
      requiredDiagnosticSteps: [
        'Established location pattern: annex only vs everywhere',
        'Established multi-user pattern: everyone in the room, not just Sam',
        'Concluded shared infrastructure (AP), explicitly clearing Sam\'s laptop',
        'Offered a workaround for important calls',
      ],
      requiredExplanationElements: [
        'Plain-words: the box that broadcasts Wi-Fi in that room is faulty; your laptop was never the problem',
        'What happens next and where to sit meanwhile',
      ],
      jargonTraps: ['WAP', 'SSID', 'roaming', '2.4GHz/5GHz band', 'RSSI'],
    },
  },
}
