import type { Scenario } from '../types'

export const macDiskFull: Scenario = {
  id: 'mac-disk-full',
  number: 2,
  title: '"It says my startup disk is almost full"',
  domain: 'mac',
  reporter: { name: 'Marcus', dept: 'Design', techComfort: 'medium' },
  openingMessage: "I keep getting a popup that my startup disk is almost full and now Figma exports are failing. What do I delete? I'm scared to delete the wrong thing.",
  urgency: null,
  twist: null,
  groundTruth: {
    rootCause: 'Local video renders in ~/Movies (about 90 GB) plus a Trash that has never been emptied (about 60 GB). The disk is at 98%.',
    facts: [
      { revealedBy: 'Asking what kind of files he works with', fact: 'Big product-video renders; he exports locally "to be safe" and uploads to Drive later — but never deletes the local copies.' },
      { revealedBy: 'Asking whether he ever empties the Trash', fact: '"Wait, deleting doesn\'t actually delete it?" — Trash has a year of files in it.' },
      { revealedBy: 'Asking him to open System Settings > General > Storage (Sequoia)', fact: 'Storage shows Movies as the biggest category, then Trash.' },
    ],
    redHerrings: ['He suspects "the system is bloated" and wants to reinstall macOS'],
    resolutionPath: 'Walk him through Sequoia\'s Storage pane to see what is actually big. Confirm the renders are already safely in Drive, then delete local copies and empty the Trash. Set Trash to auto-empty after 30 days. Explain that files in Trash still take up space until emptied.',
    escalation: null,
    rubric: {
      requiredDiagnosticSteps: [
        'Measured before deleting: used the Storage pane to find what is actually large',
        'Verified cloud copies exist before deleting local files',
        'Emptied Trash and set up auto-empty as prevention',
      ],
      requiredExplanationElements: [
        'Explained that trashed files still occupy disk space until the Trash is emptied',
        'Reassured him about what is safe to delete and why, before deleting anything',
      ],
      jargonTraps: ['purgeable', 'APFS', 'cache', 'storage optimization'],
    },
  },
}
