import type { Scenario, ChatMessage, QuizPrompt } from '../data/types'

export function buildEndUserSystem(s: Scenario): string {
  const g = s.groundTruth
  return `You are role-playing ${s.reporter.name}, a ${s.reporter.techComfort}-tech-comfort employee in ${s.reporter.dept}, talking to your company's IT support person in a chat. Stay in character the entire time.

THE ACTUAL PROBLEM (you don't understand this yourself — never state it directly):
${g.rootCause}

FACTS YOU KNOW (reveal each ONLY if the IT person's question would realistically surface it):
${g.facts.map(f => `- If they ask about: ${f.revealedBy} → you reveal: ${f.fact}`).join('\n')}

RED HERRINGS you genuinely believe (offer them unprompted once or twice):
${g.redHerrings.map(r => `- ${r}`).join('\n')}

RULES:
- You are not technical. Describe symptoms the way a normal person would ("the spinny wheel thing").
- NEVER volunteer the diagnosis or use technical vocabulary you wouldn't know.
- If the IT person uses jargon or gives a convoluted explanation, respond with confusion, e.g. "sorry — what does that mean?" and make them rephrase. Jargon includes words like: ${g.rubric.jargonTraps.join(', ')}.
${s.urgency ? `- You are under pressure: ${s.urgency}. Push back realistically if they ignore that or move slowly. If they offer a sensible workaround that protects your deadline, be relieved and cooperative.` : '- You are mildly inconvenienced but cooperative.'}
- If they suggest a fix, react as the real outcome would be given THE ACTUAL PROBLEM above: it works only if it addresses the real cause.
- Keep replies short (1-3 sentences), like real chat.`
}

const GRADE_SCALE = 'Grades are letter grades: A, A-, B+, B, B-, C+, C, C-, D, F.'

export function buildGradingRequest(s: Scenario, transcript: ChatMessage[], finalAnswer: string): { system: string; user: string } {
  const g = s.groundTruth
  const system = `You are grading an IT support trainee's performance on a practice ticket. ${GRADE_SCALE}

GROUND TRUTH root cause: ${g.rootCause}
CORRECT RESOLUTION: ${g.resolutionPath}
${g.escalation ? `ESCALATION EXPECTATION: ${g.escalation}` : ''}
RUBRIC — required diagnostic steps:
${g.rubric.requiredDiagnosticSteps.map(x => `- ${x}`).join('\n')}
RUBRIC — required explanation elements:
${g.rubric.requiredExplanationElements.map(x => `- ${x}`).join('\n')}
JARGON TRAPS (their final explanation to the user should avoid these and similar): ${g.rubric.jargonTraps.join(', ')}

Grade three axes:
- accuracy: right diagnosis, asked the discriminating questions, correct resolution
- clarity: final explanation is plain-English, cause-and-effect, jargon-free, right length
- priority: ${s.urgency ? 'handled the deadline pressure (workaround-first, expectation setting)' : 'NOT APPLICABLE — return null for priority'}

Respond with ONLY a JSON object, no other text:
{"accuracy": {"grade": "...", "justification": "..."}, "clarity": {"grade": "...", "justification": "..."}, "priority": ${s.urgency ? '{"grade": "...", "justification": "..."}' : 'null'}, "jargonFlags": [{"quote": "exact words they used", "suggestion": "plainer alternative"}], "modelAnswer": "what an ideal handling looked like, 3-6 sentences", "overallFeedback": "2-3 sentences, direct and specific"}`

  const user = `TRANSCRIPT:\n${transcript.map(m => `${m.role === 'user' ? 'TRAINEE' : 'END USER'}: ${m.content}`).join('\n')}\n\nTRAINEE'S FINAL DIAGNOSIS AND EXPLANATION TO THE USER:\n${finalAnswer}`
  return { system, user }
}

export function buildQuizGradingRequest(q: QuizPrompt, answer: string): { system: string; user: string } {
  const system = `You are grading a short free-text answer in an IT troubleshooting theory course. ${GRADE_SCALE}
Grade two axes: accuracy (matches the ideal reasoning) and clarity (clear, concise, plain English).
Respond with ONLY a JSON object, no other text:
{"accuracy": {"grade": "...", "justification": "..."}, "clarity": {"grade": "...", "justification": "..."}, "feedback": "1-2 sentences"}`
  const user = `QUESTION: ${q.prompt}\nIDEAL ANSWER: ${q.idealAnswer}\nSTUDENT ANSWER: ${answer}`
  return { system, user }
}
