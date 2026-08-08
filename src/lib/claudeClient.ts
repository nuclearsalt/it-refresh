import type { ChatMessage } from '../data/types'

export class ClaudeApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'ClaudeApiError'
  }
}

export interface ChatOptions {
  apiKey: string
  model: string
  system: string
  messages: ChatMessage[]
  maxTokens?: number
}

export async function chat(opts: ChatOptions): Promise<string> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': opts.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: opts.model,
      max_tokens: opts.maxTokens ?? 1024,
      system: opts.system,
      messages: opts.messages,
    }),
  })
  if (!res.ok) throw new ClaudeApiError(res.status, await res.text())
  const data = await res.json() as { content: { type: string; text?: string }[] }
  return data.content.filter(b => b.type === 'text').map(b => b.text ?? '').join('')
}
