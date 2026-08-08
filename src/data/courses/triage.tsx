import type { Course } from '../types'
import Jargon from '../../components/Jargon'

export const triage: Course = {
  id: 'triage',
  title: 'Triage & Prioritization',
  tagline: 'Impact × urgency, workaround first.',
  screens: [
    {
      heading: 'Two questions rank any ticket',
      body: <p><strong>Impact:</strong> how many people, how core the work? <strong>Urgency:</strong> how soon does it hurt? Whole team can&rsquo;t print invoices today &gt; one person&rsquo;s wallpaper is wrong. Rank by both, not by who shouts loudest.</p>,
    },
    {
      heading: 'The deadline override',
      body: <p>Low-impact + a hard deadline = urgent anyway. One presenter, client call in 40 minutes → that ticket jumps the queue. Ask early: <em>&ldquo;Is there a deadline attached to this?&rdquo;</em></p>,
    },
    {
      heading: 'Workaround first',
      body: <p>Under a deadline your job is to <strong>protect the task, then fix the cause</strong>. Loaner laptop, the printer one row over, present from the working app, stay plugged in. Say it explicitly: &ldquo;Let&rsquo;s get you through the 2pm first — I&rsquo;ll fix the real cause after.&rdquo;</p>,
    },
    {
      heading: 'Set expectations out loud',
      body: <p>People escalate because they feel unseen, not because things are slow. One sentence prevents it: what you found, what happens next, when they&rsquo;ll hear from you. Never let a ticket go silent.</p>,
    },
    {
      heading: 'Escalate early, escalate well',
      body: <p><Jargon slug="escalation">Escalation</Jargon> is a decision, not a defeat. Hardware faults, vendor outages, admin rights you don&rsquo;t have — recognize them fast. A good escalation carries: exact symptoms, what you ruled out, business impact, and the workaround already in place.</p>,
    },
    {
      heading: 'The trap: heroics',
      body: <p>Spending 90 minutes on a root cause while the user misses their deadline is a failure — even if you fix it. If basic troubleshooting hasn&rsquo;t landed in ~15 minutes and a deadline looms: workaround, communicate, escalate or schedule.</p>,
    },
  ],
  quiz: [
    {
      prompt: 'Two tickets arrive together: (a) a VP\'s laptop battery dies fast; (b) the shipping team\'s label printer is down and a carrier pickup is at 3pm. Which first, and why?',
      idealAnswer: 'The printer: higher impact (a whole team and a hard external deadline) beats seniority. The VP\'s battery is real but not time-critical — acknowledge it, set a time, handle the pickup first.',
    },
    {
      prompt: 'A user\'s Mac keeps shutting down and they\'re mid month-end close. You suspect hardware. What do you do in the next ten minutes?',
      idealAnswer: 'Workaround first: keep it stable (plugged in, or a loaner) so month-end continues, back up their work, then open the hardware repair. Tell them the plan and the timeline in one plain sentence.',
    },
    {
      prompt: 'Write the two-sentence update you\'d send a user whose issue needs a vendor escalation.',
      idealAnswer: 'Something like: "The problem is on the vendor\'s side — I\'ve escalated with all the details and you don\'t need to repeat anything. Meanwhile use [workaround]; I\'ll update you by [specific time]." States cause, next step, workaround, and when they\'ll hear back.',
    },
    {
      prompt: 'What makes an escalation "good"? List the four things it must carry.',
      idealAnswer: 'Exact symptoms (with any error text), what you already ruled out, the business impact/deadline, and the workaround currently in place. That lets the next level start where you stopped instead of starting over.',
    },
  ],
}
