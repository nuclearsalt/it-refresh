import type { Scenario } from '../types'

export const wsMissingEmail: Scenario = {
  id: 'ws-missing-email', number: 9, title: '"My client\'s email never arrived"', domain: 'workspace',
  reporter: { name: 'Priya', dept: 'Legal', techComfort: 'medium' },
  openingMessage: "A client swears they sent me the signed contract this morning — twice. It's not in my inbox, not in spam, nowhere. They're getting annoyed and honestly so am I. Signing deadline is tomorrow 10am.",
  urgency: 'Contract signing deadline tomorrow 10am',
  twist: 'The message is not findable from the user side at all — resolving this requires the Google Admin console (you have admin rights in this role).',
  groundTruth: {
    rootCause: 'The client\'s email has a zip attachment, and a company-wide compliance rule sent it to the ADMIN quarantine in Google Workspace. Admin-quarantined mail never reaches the user\'s mailbox — not even their Spam folder.',
    facts: [
      { revealedBy: 'Asking whether she checked Spam and searched All Mail', fact: 'Yes — searched everywhere, including the client\'s address. Zero results today.' },
      { revealedBy: 'Asking if other emails from this client arrive', fact: 'Plain emails from them arrived fine last week. Today\'s had "the contract attached as a zip file".' },
      { revealedBy: 'Checking Email Log Search / quarantine in the Admin console (trainee action)', fact: 'Both messages show: received by Google, action = quarantined by the attachment-compliance rule.' },
      { revealedBy: 'Asking what kind of attachment it was', fact: 'A password-protected zip — their firm\'s standard practice for contracts.' },
    ],
    redHerrings: ['Priya is convinced the client typed her address wrong', 'She wants IT to "restart her Gmail"'],
    resolutionPath: 'Nothing user-side + arrives-normally-except-this-one → check the admin layer. In the Admin console, find both messages in quarantine, release them, and allowlist the sender (or adjust the rule for password-protected zips per policy). Verify Priya sees the contract, well before the 10am deadline. Explain the invisible company filter simply.',
    escalation: null,
    rubric: {
      requiredDiagnosticSteps: [
        'Exhausted user-visible locations before jumping to admin tools',
        'Spotted the discriminator: only the attachment email failed',
        'Used admin quarantine / Email Log Search to locate and release the messages',
        'Prevented recurrence (allowlist or rule adjustment) with deadline in mind',
      ],
      requiredExplanationElements: [
        'Plain-words: a company safety filter held the message before it ever reached your mailbox — nothing you or the client did wrong',
        'Confirmed the deadline is safe and what to tell the client',
      ],
      jargonTraps: ['quarantine', 'MX record', 'content compliance rule', 'allowlist', 'SPF/DKIM'],
    },
  },
}
