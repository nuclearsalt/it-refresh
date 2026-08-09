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
      // Omitting `thinking` runs adaptive thinking on claude-sonnet-5 / claude-opus-5, and
      // max_tokens caps thinking + response text together. 4096 leaves enough headroom that
      // grading JSON isn't truncated mid-string by a burst of adaptive thinking.
      max_tokens: opts.maxTokens ?? 4096,
      system: opts.system,
      messages: opts.messages,
    }),
  })
  if (!res.ok) throw new ClaudeApiError(res.status, await res.text())
  const data = await res.json() as { content: { type: string; text?: string }[]; stop_reason?: string }
  // The API returns HTTP 200 for both a refusal and a max_tokens truncation. A refusal means
  // no usable content was produced, so surface it as an error rather than silently returning
  // empty/partial text. A max_tokens truncation still returns whatever text was generated —
  // callers' JSON parsers already handle a malformed/incomplete response.
  if (data.stop_reason === 'refusal') {
    throw new ClaudeApiError(200, 'Claude declined to respond to this request.')
  }
  return data.content.filter(b => b.type === 'text').map(b => b.text ?? '').join('')
}
