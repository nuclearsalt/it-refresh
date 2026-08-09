import type { Scenario } from '../types'

export const wsCalendar: Scenario = {
  id: 'ws-calendar', number: 11, title: '"Half the invitees showed up at the wrong time"', domain: 'workspace',
  reporter: { name: 'Grace', dept: 'Executive Assistant', techComfort: 'medium' },
  openingMessage: "I moved the board prep meeting from 3pm to 1pm two days ago. Today three external attendees joined at 3pm — they never saw the change. Internally everyone had it right. This CANNOT happen for the actual board meeting Friday.",
  urgency: 'The actual board meeting is Friday — the same mistake there is unacceptable',
  twist: null,
  groundTruth: {
    rootCause: 'When Grace changed the time, Google Calendar asked "Send updated invitations to guests?" and she clicked "Don\'t send" (avoiding "spamming people"). Internal calendars updated silently; external attendees\' calendars kept the old time because no update email went out.',
    facts: [
      { revealedBy: 'Asking exactly what she clicked when saving the change', fact: '"It asked about emailing everyone and I said don\'t send — I didn\'t want to spam the executives."' },
      { revealedBy: 'Asking whether the affected attendees are internal or external', fact: 'All three who missed it are external (board members on their own email systems). Internal folks were fine.' },
      { revealedBy: 'Asking what the externals\' invites show now', fact: 'One forwarded a screenshot: their calendar still shows 3pm — the original invitation.' },
    ],
    redHerrings: ['Grace suspects "Google and Outlook don\'t sync" and wants to switch the board to Outlook invites'],
    resolutionPath: 'External guests only learn of changes via the update email — clicking "Don\'t send" froze their copies at 3pm. Fix for Friday: re-send updates for the current event (Send now), have externals confirm the right time landed, and set the rule: any change involving external guests → always Send. Internal-only silent updates are fine.',
    escalation: null,
    rubric: {
      requiredDiagnosticSteps: [
        'Asked what she clicked at save time (the what-changed question)',
        'Spotted the internal-vs-external discriminator and explained why they diverged',
        'Made Friday safe: resent updates and got confirmation from externals',
        'Left her a clear rule for future changes',
      ],
      requiredExplanationElements: [
        'Plain-words: outside guests only get changes if the update email is sent; skipping it left their calendars frozen at the old time',
        'No blame — her spam instinct was reasonable; give the rule that reconciles it',
      ],
      jargonTraps: ['ICS', 'CalDAV', 'propagation', 'federation'],
    },
  },
}
