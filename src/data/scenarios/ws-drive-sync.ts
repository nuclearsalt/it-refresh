import type { Scenario } from '../types'

export const wsDriveSync: Scenario = {
  id: 'ws-drive-sync', number: 10, title: '"My edits disappeared from the shared sheet"', domain: 'workspace',
  reporter: { name: 'Tom', dept: 'Marketing', techComfort: 'low' },
  openingMessage: "I spent two hours updating the campaign budget sheet yesterday and my teammate says she's looking at it and NONE of my numbers are there. Did Google delete my work??",
  urgency: null, twist: null,
  groundTruth: {
    rootCause: 'Tom downloaded the Google Sheet as an Excel file last week ("to work on the plane") and has been editing the local copy in Excel ever since. The shared Sheet in Drive was never touched; his work is safe in the local file.',
    facts: [
      { revealedBy: 'Asking HOW he opens the sheet (icon, app, where)', fact: '"I open it from my Downloads folder... it opens in Excel. Green icon? No, mine\'s the Excel one."' },
      { revealedBy: 'Asking when he last opened it from Drive in the browser', fact: 'Last week, before his flight — he downloaded it "as a backup" and kept using that.' },
      { revealedBy: 'Asking whether his file shows his numbers', fact: 'Yes! His Excel file has all his work. The online one doesn\'t.' },
    ],
    redHerrings: ['"Google deleted my work" / he wants to report a Google outage', 'His teammate suspects someone reverted the version history'],
    resolutionPath: 'His work isn\'t lost — it lives in a divorced local copy. Import/paste the local edits back into the shared Sheet (File > Import in Sheets), verify the teammate sees them, then show the difference between the shared living document and a downloaded copy. Point out version history as the safety net that makes local "backup copies" unnecessary.',
    escalation: null,
    rubric: {
      requiredDiagnosticSteps: [
        'Asked the workflow question (how/where he opens it) instead of assuming a sync failure',
        'Located the fork: downloaded copy vs shared Sheet',
        'Reunited the data and verified the teammate sees it',
        'Taught the shared-doc vs downloaded-copy distinction without condescension',
      ],
      requiredExplanationElements: [
        'Reassurance first: nothing was deleted, the work is safe',
        'Plain-words fork analogy: he\'s been writing in a photocopy while everyone reads the original',
      ],
      jargonTraps: ['sync client', 'version history', 'file format', 'xlsx', 'cloud'],
    },
  },
}
