import type { Course } from '../types'
import Jargon from '../../components/Jargon'

export const sixStep: Course = {
  id: 'six-step',
  title: 'The Six Steps',
  tagline: 'The wrapper around every ticket.',
  screens: [
    {
      heading: '1 · Identify',
      body: <p>Get the real symptom, not the user&rsquo;s diagnosis. &ldquo;The internet is down&rdquo; might mean one website is slow. Ask: what exactly did you see? When did it start? <strong>What changed?</strong> Can you show me?</p>,
    },
    {
      heading: '2 · Theorize',
      body: <p>Form the most probable cause — using Slice the Pie or Network Paths. Prefer boring theories: recent change, full disk, logged-out <Jargon slug="vpn">VPN</Jargon>, stale <Jargon slug="cache">cache</Jargon>. Exotic causes are rare.</p>,
    },
    {
      heading: '3 · Test the theory',
      body: <p>Find the cheapest test that could prove you wrong: try another account, another device, a <Jargon slug="incognito">private window</Jargon>, plugged-in vs battery. Theory fails → back to step 2 with new data. Don&rsquo;t marry your first guess.</p>,
    },
    {
      heading: '4 · Plan, then fix',
      body: <p>Before acting: could this fix lose data or interrupt work? Tell the user what you&rsquo;re doing in one plain sentence. Under deadline, a <strong>workaround now</strong> beats a root-cause fix later (see Triage).</p>,
    },
    {
      heading: '5 · Verify — fully',
      body: <p>Have the <em>user</em> confirm their actual task works — not just that a ping succeeds. Then prevent recurrence: empty the Trash on a schedule, enable updates, request the printer&rsquo;s address be reserved.</p>,
    },
    {
      heading: '6 · Document',
      body: <p>Write what the symptom was, the cause, the fix, and what you ruled out — in the ticket. Future-you (and every teammate) inherits it. An <Jargon slug="escalation">escalation</Jargon> without notes restarts the whole investigation.</p>,
    },
  ],
  quiz: [
    {
      prompt: 'A user reports "email is broken." Which step are you in and what are your first two questions?',
      idealAnswer: 'Step 1, Identify — pin down the actual symptom. Ask what exactly happens (can\'t send? can\'t receive? error text?) and when it started / what changed. Their diagnosis isn\'t the symptom.',
    },
    {
      prompt: 'Your theory is "the sync client is signed out." Name the cheapest test, and what you do if the test disproves it.',
      idealAnswer: 'Look at the Drive for desktop menu-bar icon / sign-in state — ten seconds, no risk. If it\'s signed in and syncing, the theory is dead: return to step 2 and form a new theory from what the test revealed, rather than forcing the fix anyway.',
    },
    {
      prompt: 'Why is "it pings now" not verification? What does real verification look like?',
      idealAnswer: 'The user\'s task, not a technical probe, is the definition of fixed. Real verification: the user performs their actual task (prints the labels, opens the file) and confirms it works — plus a prevention step so it doesn\'t come back.',
    },
  ],
}
