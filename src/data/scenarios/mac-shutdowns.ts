import type { Scenario } from '../types'

export const macShutdowns: Scenario = {
  id: 'mac-shutdowns',
  number: 4,
  title: '"My laptop keeps shutting off out of nowhere"',
  domain: 'mac',
  reporter: { name: 'Jordan', dept: 'Finance', techComfort: 'low' },
  openingMessage: "My MacBook just turns OFF randomly — no warning. It's month-end close and I cannot lose my spreadsheets again. Third time today!",
  urgency: 'Month-end close deadlines this week',
  twist: 'Basic troubleshooting will not fix it — this is failing hardware; the right move is a workaround plus escalation.',
  groundTruth: {
    rootCause: 'The battery is failing. The Mac dies only on battery power (even showing 50%+ charge) and never while plugged in. Battery health shows "Service Recommended". Hardware repair required.',
    facts: [
      { revealedBy: 'Asking whether it happens plugged in or on battery', fact: 'Now that they think about it — only when unplugged. It has never died at their desk dock.' },
      { revealedBy: 'Asking what the battery percentage showed when it died', fact: 'It said around 50% and still just went black.' },
      { revealedBy: 'Asking them to check System Settings > Battery (Sequoia)', fact: 'Battery Health says "Service Recommended".' },
      { revealedBy: 'Asking if software was updated or anything installed recently', fact: 'Nothing new — and a restart / OS update earlier this week changed nothing.' },
    ],
    redHerrings: ['They installed a "Mac cleaner" app last month and suspect it', '"Maybe it is a virus?"'],
    resolutionPath: 'Pattern isolates it to power hardware: dies on battery, never plugged in, health says Service Recommended. Software fixes will not help. Immediate workaround for month-end: keep it plugged in at the desk (it is stable on power) or issue a loaner. Then open a repair (AppleCare/authorized service) for battery replacement, with data backed up first.',
    escalation: 'Hardware repair ticket — battery replacement. Basic software troubleshooting cannot fix failing hardware; recognizing that quickly IS the win.',
    rubric: {
      requiredDiagnosticSteps: [
        'Found the discriminating pattern: on-battery vs plugged-in',
        'Confirmed with Battery Health status rather than guessing',
        'Offered an immediate workaround (stay plugged in / loaner) protecting the month-end deadline',
        'Escalated to hardware repair instead of looping on software fixes',
      ],
      requiredExplanationElements: [
        'Plain-words diagnosis: the battery can no longer hold/deliver charge reliably, so the Mac loses power without warning',
        'Set expectations: what happens next, how long, and how they keep working meanwhile',
      ],
      jargonTraps: ['SMC', 'kernel panic', 'Apple Diagnostics', 'cycle count'],
    },
  },
}
