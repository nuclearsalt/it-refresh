import type { Scenario } from '../types'

export const printerOffline: Scenario = {
  id: 'printer-offline', number: 7, title: '"The label printer says offline AGAIN"', domain: 'network',
  reporter: { name: 'Nina', dept: 'Operations', techComfort: 'medium' },
  openingMessage: "The shipping label printer shows 'offline' on everyone's Mac. The carrier pickup is at 3pm and I have 40 packages. The printer's screen looks totally normal!",
  urgency: 'Carrier pickup at 3pm — 40 packages need labels',
  twist: null,
  groundTruth: {
    rootCause: 'A weekend power blip rebooted the printer; DHCP gave it a new IP address. Every Mac\'s print queue still points to the old address, so all queues show offline while the printer itself is healthy.',
    facts: [
      { revealedBy: 'Asking if anyone can print or just her', fact: 'Nobody in Ops can print to it. All Macs say offline.' },
      { revealedBy: 'Asking whether the printer lost power recently', fact: '"There was that power blip Saturday — the microwave tripped something."' },
      { revealedBy: 'Asking what the printer\'s own screen/network menu shows', fact: 'Printer says connected, and its network menu shows an address ending in .87 — the queue on the Macs shows .52.' },
      { revealedBy: 'Asking if there is another printer nearby', fact: 'There is a second printer one row over that works.' },
    ],
    redHerrings: ['Nina wants to factory-reset the printer because "it worked after we reset it last year"'],
    resolutionPath: 'Deadline first: route labels to the working printer one row over NOW. Then fix: remove and re-add the label printer on the Macs (rebuilding the queue at the new address). Prevent: ask the network admin to reserve the printer\'s address so reboots stop breaking it.',
    escalation: null,
    rubric: {
      requiredDiagnosticSteps: [
        'Established everyone-affected (shared cause, not one Mac)',
        'Connected the power blip to the address change (asked what changed)',
        'Provided the 3pm workaround before the real fix',
        'Included prevention: address reservation request',
      ],
      requiredExplanationElements: [
        'Plain-words: the printer moved to a new address after the power blip; the computers were still knocking on the old door',
        'Clear now-vs-later: labels print now on the neighbor printer; the real fix follows',
      ],
      jargonTraps: ['DHCP lease', 'static IP', 'print spooler', 'CUPS', 'queue'],
    },
  },
}
