import { buildEndUserSystem, buildGradingRequest, buildQuizGradingRequest } from './prompts'
import { getScenario } from '../data/scenarios'

const scenario = getScenario('mac-slow')!

describe('buildEndUserSystem', () => {
  const sys = buildEndUserSystem(scenario)

  it('embeds persona, root cause, and every fact', () => {
    expect(sys).toContain('Maya')
    expect(sys).toContain(scenario.groundTruth.rootCause)
    for (const f of scenario.groundTruth.facts) expect(sys).toContain(f.fact)
  })

  it('includes the behavior rules', () => {
    expect(sys).toMatch(/never volunteer the diagnosis/i)
    expect(sys).toMatch(/jargon/i)
    expect(sys).toMatch(/what does that mean/i)
    expect(sys).toContain(scenario.urgency!)
  })
})

describe('buildGradingRequest', () => {
  const transcript = [{ role: 'assistant' as const, content: 'It is slow!' }]
  const { system, user } = buildGradingRequest(scenario, transcript, 'Close Chrome, one page is hogging things')

  it('demands JSON with the GradeReport schema keys', () => {
    for (const key of ['accuracy', 'clarity', 'priority', 'jargonFlags', 'modelAnswer', 'overallFeedback']) {
      expect(system).toContain(key)
    }
  })

  it('includes rubric, transcript, and final answer', () => {
    expect(system).toContain(scenario.groundTruth.rubric.requiredDiagnosticSteps[0])
    expect(user).toContain('It is slow!')
    expect(user).toContain('Close Chrome, one page is hogging things')
  })
})

describe('buildQuizGradingRequest', () => {
  it('includes prompt, ideal answer, and student answer', () => {
    const { system, user } = buildQuizGradingRequest(
      { prompt: 'First split?', idealAnswer: 'Device vs not-device' }, 'I would check if others see it too')
    expect(system).toContain('accuracy')
    expect(user).toContain('First split?')
    expect(user).toContain('Device vs not-device')
    expect(user).toContain('I would check if others see it too')
  })
})
