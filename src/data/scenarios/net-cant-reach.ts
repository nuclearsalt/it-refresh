import type { Scenario } from '../types'

export const netCantReach: Scenario = {
  id: 'net-cant-reach', number: 6, title: '"I can\'t open the finance server"', domain: 'network',
  reporter: { name: 'Elena', dept: 'Finance', techComfort: 'low' },
  openingMessage: "The finance reporting tool won't load — it just spins and says it can't connect. I have numbers due to my director by end of day. YouTube works, so my internet is fine, right?",
  urgency: 'Report due to her director by end of day',
  twist: null,
  groundTruth: {
    rootCause: 'The reporting tool is internal-only and requires VPN. The VPN client silently signed her out after last week\'s password change; it is still trying her old cached password.',
    facts: [
      { revealedBy: 'Asking whether other websites work', fact: 'Everything public works. Only the finance tool fails.' },
      { revealedBy: 'Asking about the VPN icon/menu bar', fact: '"There\'s a little shield icon that says Disconnected... should it say that?"' },
      { revealedBy: 'Asking what changed recently / password changes', fact: 'IT made her change her password last week. The VPN kept "erroring" once and she dismissed it.' },
      { revealedBy: 'Asking if colleagues can open the tool', fact: 'Her deskmate can open it fine — so the tool itself is up.' },
    ],
    redHerrings: ['She is sure the tool "crashed" and wants you to restart the server'],
    resolutionPath: 'Public internet works + one internal tool fails + colleague unaffected → her path to the internal network, i.e. the VPN. Reconnect the VPN signing in with the NEW password; verify the tool loads; show her the shield icon meaning for next time.',
    escalation: null,
    rubric: {
      requiredDiagnosticSteps: [
        'Split public vs internal (top-down entry: internet works, one internal tool fails)',
        'Checked VPN state and connected the recent password change to it',
        'Verified the tool loads and she can run her report before closing',
      ],
      requiredExplanationElements: [
        'Plain-words tunnel analogy: the tool lives inside the office network; the secure tunnel to it was signed out',
        'Deadline acknowledged: fastest path chosen, report protected',
      ],
      jargonTraps: ['VPN tunnel', 'DNS', 'intranet', 'authentication', 'credentials'],
    },
  },
}
