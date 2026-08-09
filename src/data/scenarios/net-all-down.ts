import type { Scenario } from '../types'

export const netAllDown: Scenario = {
  id: 'net-all-down', number: 8, title: '"EVERYTHING is down for me"', domain: 'network',
  reporter: { name: 'Ravi', dept: 'Engineering', techComfort: 'high' },
  openingMessage: "My whole connection is dead at my desk — wired. Drops for 30 seconds, comes back for two minutes, dies again. I already swapped the Ethernet cable, I'm not a noob. Wi-Fi is banned for my test rig.",
  urgency: null,
  twist: 'Basic troubleshooting (his own cable swap) already failed — the fault is the wall jack/switch port; the win is isolating it and escalating with a workaround.',
  groundTruth: {
    rootCause: 'The switch port feeding his wall jack is failing (link flapping). His laptop, dock, and both cables are fine; the same setup works perfectly at the next desk.',
    facts: [
      { revealedBy: 'Asking whether neighbors are affected', fact: 'Just him. His neighbor two feet away is rock solid.' },
      { revealedBy: 'Asking what he has already tried', fact: 'Swapped Ethernet cables (twice), rebooted, reinstalled the dock driver. No change.' },
      { revealedBy: 'Asking him to plug the SAME laptop+dock+cable into the neighbor\'s wall jack', fact: 'Totally stable at the neighbor\'s jack. Flaps only on his own jack.' },
      { revealedBy: 'Asking what the link light does when it drops', fact: 'The port light blinks out entirely, then renegotiates — on his jack only.' },
    ],
    redHerrings: ['He suspects the latest macOS update broke his dock\'s driver', 'He wants a new dock ordered'],
    resolutionPath: 'One user + cable already swapped → move the split upstream: same equipment on another jack works, so the fault is his jack/port path, not any of his gear. Workaround: work from the neighboring jack (long cable) or approved wired alternative. Escalate to network/facilities to test-and-replace the jack or move him to a different switch port — with the isolation evidence written up.',
    escalation: 'Wall jack / switch port replacement is not an end-user-support fix. The deliverable is the isolation (equipment cleared, jack implicated) plus a workaround and a precise escalation.',
    rubric: {
      requiredDiagnosticSteps: [
        'Respected work already done (did not re-run his cable swap)',
        'Ran the discriminating test: same rig on a different jack',
        'Cleared his equipment explicitly and implicated the jack/port',
        'Escalated with evidence and left him a working workaround',
      ],
      requiredExplanationElements: [
        'Tech-savvy user: crisper language is fine, but the summary must still be clean cause-and-effect',
        'Escalation note quality: symptoms, ruled-out list, impact, workaround in place',
      ],
      jargonTraps: ['link flapping', 'auto-negotiation', 'duplex mismatch', 'patch panel'],
    },
  },
}
