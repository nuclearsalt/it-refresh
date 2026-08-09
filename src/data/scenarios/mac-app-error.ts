import type { Scenario } from '../types'

export const macAppError: Scenario = {
  id: 'mac-app-error',
  number: 3,
  title: '"Excel crashes every single time I open it"',
  domain: 'mac',
  reporter: { name: 'Dana', dept: 'Accounting', techComfort: 'medium' },
  openingMessage: 'Excel shows "Microsoft Excel quit unexpectedly" every time I open it. Word and Outlook are fine. I already rebooted twice, it did nothing.',
  urgency: null,
  twist: null,
  groundTruth: {
    rootCause: 'Excel is three versions out of date and crashes on launch trying to load a corrupted recent-workbook state; updating Excel fixes it.',
    facts: [
      { revealedBy: 'Asking if other apps (or other Office apps) have problems', fact: 'Only Excel. Word and Outlook are fine — so it is app-level, not OS or hardware.' },
      { revealedBy: 'Asking what changed / when it started', fact: 'Started Monday. She always clicks "Later" on the Microsoft AutoUpdate popup because she is busy.' },
      { revealedBy: 'Asking her to check the version or open Microsoft AutoUpdate', fact: 'AutoUpdate shows Excel pending updates from three versions back.' },
      { revealedBy: 'Asking whether it crashes before or after a file opens', fact: 'Crashes immediately at launch, before any spreadsheet appears.' },
    ],
    redHerrings: ['She is convinced a specific "cursed" budget file broke Excel forever'],
    resolutionPath: 'Slice: only one app fails, so it is application-level. Run Microsoft AutoUpdate, install pending Excel updates, relaunch. Verify her budget file opens. Explain why deferring updates eventually bites.',
    escalation: null,
    rubric: {
      requiredDiagnosticSteps: [
        'Established scope: one app vs all apps (application-level fault)',
        'Asked what changed / when it started',
        'Applied updates and verified the original file opens afterward',
      ],
      requiredExplanationElements: [
        'Plain-words cause and effect: the app was old and confused, updating gives it a fresh, fixed copy',
        'Non-condescending nudge to let updates run',
      ],
      jargonTraps: ['plist', 'preferences file', 'safe mode', 'clean install'],
    },
  },
}
