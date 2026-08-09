import type { Scenario } from '../types'

export const wsBrowserSlow: Scenario = {
  id: 'ws-browser-slow', number: 12, title: '"Chrome has become unusable"', domain: 'workspace',
  reporter: { name: 'Leo', dept: 'Customer Success', techComfort: 'low' },
  openingMessage: "Chrome takes forever to load anything, and shopping sites keep opening weird coupon popups. Started maybe a week ago. The rest of my Mac feels normal. I live in Chrome all day — help.",
  urgency: null, twist: null,
  groundTruth: {
    rootCause: 'A "coupon finder" extension Leo installed ~a week ago injects scripts into every page: it slows all loads and spawns the popups. Incognito (extensions off) is fast and clean.',
    facts: [
      { revealedBy: 'Asking if the slowness is Chrome-only or Mac-wide', fact: 'Only Chrome. Slack, Mail, everything else is snappy.' },
      { revealedBy: 'Asking what changed / what was installed about a week ago', fact: '"I added this coupon thing my sister recommended... about a week ago actually."' },
      { revealedBy: 'Asking him to try the same pages in an Incognito window', fact: 'Incognito is fast and popup-free. "Whoa. Why is THIS one fine?"' },
      { revealedBy: 'Asking him to open chrome://extensions', fact: 'The coupon extension is there, enabled, with access to "all sites".' },
    ],
    redHerrings: ['Leo assumes he "has a virus" and wants a full antivirus scan', 'He also blames a recent Chrome update'],
    resolutionPath: 'One app (Chrome) + timing matches an install + clean in incognito → the extension. Remove it, verify normal browsing in a regular window, and give a one-line rule for future add-ons (fewer, known publishers). Optional: clear cached data from the affected week.',
    escalation: null,
    rubric: {
      requiredDiagnosticSteps: [
        'Scoped Chrome-only vs system-wide',
        'Asked what changed and matched the timeline to the install',
        'Used incognito as the isolation test and explained what it proved',
        'Removed the extension and verified in a normal window',
      ],
      requiredExplanationElements: [
        'Plain-words: the add-on rides along inside every page, slowing them and injecting popups; removing it takes the passenger out',
        'De-escalated the virus fear honestly (it was adware-ish behavior, now gone, no scan drama)',
      ],
      jargonTraps: ['extension injection', 'adware', 'cache', 'user profile', 'malware scan'],
    },
  },
}
