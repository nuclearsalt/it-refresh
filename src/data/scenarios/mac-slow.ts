import type { Scenario } from '../types'

export const macSlow: Scenario = {
  id: 'mac-slow',
  number: 1,
  title: '"My Mac is SO slow today"',
  domain: 'mac',
  reporter: { name: 'Maya', dept: 'Sales', techComfort: 'low' },
  openingMessage: "My Mac has been crawling ALL morning and I present to a client at 2pm — that's in 40 minutes. Can you fix it right now??",
  urgency: 'Presents to a client in 40 minutes',
  twist: null,
  groundTruth: {
    rootCause: 'Chrome has ~40 tabs open including a live sales dashboard tab that has a memory leak; one Chrome Helper process is pinning the CPU, which also spins the fan.',
    facts: [
      { revealedBy: 'Asking whether everything is slow or mostly one app', fact: "Mostly Chrome, and the fan is really loud. Keynote opened fine earlier." },
      { revealedBy: 'Asking how many tabs / what she keeps open', fact: 'She keeps "everything" open — around 40 tabs, including the sales dashboard she leaves running for days.' },
      { revealedBy: 'Asking when she last restarted the Mac or Chrome', fact: '"I never restart, I just close the lid."' },
      { revealedBy: 'Asking if she has seen any low-disk warnings', fact: 'No warnings; storage is fine.' },
    ],
    redHerrings: ['"IT pushed some update last week, maybe that broke it?" (the update is unrelated)'],
    resolutionPath: 'Acknowledge the deadline and secure the presentation first: her slides are in Keynote, which works — have her open the deck now so she is safe for 2pm. Then quit Chrome fully (saving tabs) and reopen only the tabs she needs; the runaway dashboard tab was the load. Advise restarting the Mac tonight and not keeping 40 tabs pinned.',
    escalation: null,
    rubric: {
      requiredDiagnosticSteps: [
        'Acknowledged the 40-minute deadline and secured a workaround (presentation safety) before deep troubleshooting',
        'Localized the problem: whole machine vs one app (slice the pie)',
        'Identified Chrome/tab load as the cause, not the OS or hardware',
        'Verified with her that things were fast again after the fix',
      ],
      requiredExplanationElements: [
        'Cause-and-effect in plain words, e.g. "one webpage is hogging your computer\'s attention, so everything else has to wait"',
        'A concrete prevention tip (restart sometimes / fewer standing tabs) without lecturing',
      ],
      jargonTraps: ['process', 'CPU', 'RAM', 'Activity Monitor', 'kill', 'memory leak'],
    },
  },
}
