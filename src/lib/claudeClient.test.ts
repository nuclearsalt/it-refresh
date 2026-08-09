import { chat, ClaudeApiError } from './claudeClient'

const okResponse = {
  ok: true,
  json: async () => ({ content: [{ type: 'text', text: 'hello ' }, { type: 'text', text: 'there' }] }),
}

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okResponse))
})

describe('claudeClient.chat', () => {
  it('POSTs to the messages API with required headers and body', async () => {
    await chat({
      apiKey: 'sk-test', model: 'claude-sonnet-5', system: 'be helpful',
      messages: [{ role: 'user', content: 'hi' }],
    })
    const [url, init] = vi.mocked(fetch).mock.calls[0]
    expect(url).toBe('https://api.anthropic.com/v1/messages')
    expect(init?.method).toBe('POST')
    const headers = init?.headers as Record<string, string>
    expect(headers['x-api-key']).toBe('sk-test')
    expect(headers['anthropic-version']).toBe('2023-06-01')
    expect(headers['anthropic-dangerous-direct-browser-access']).toBe('true')
    const body = JSON.parse(init?.body as string)
    expect(body).toEqual({
      model: 'claude-sonnet-5', max_tokens: 4096, system: 'be helpful',
      messages: [{ role: 'user', content: 'hi' }],
    })
  })

  it('defaults max_tokens to 4096 to leave room for adaptive thinking', async () => {
    await chat({
      apiKey: 'k', model: 'm', system: 's', messages: [{ role: 'user', content: 'hi' }],
    })
    const [, init] = vi.mocked(fetch).mock.calls[0]
    const body = JSON.parse(init?.body as string)
    expect(body.max_tokens).toBe(4096)
  })

  it('respects an explicit maxTokens override', async () => {
    await chat({
      apiKey: 'k', model: 'm', system: 's', messages: [{ role: 'user', content: 'hi' }],
      maxTokens: 8192,
    })
    const [, init] = vi.mocked(fetch).mock.calls[0]
    const body = JSON.parse(init?.body as string)
    expect(body.max_tokens).toBe(8192)
  })

  it('concatenates text blocks from the response', async () => {
    const text = await chat({
      apiKey: 'k', model: 'm', system: 's', messages: [{ role: 'user', content: 'hi' }],
    })
    expect(text).toBe('hello there')
  })

  it('throws ClaudeApiError with status on non-OK response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false, status: 429, text: async () => 'rate limited',
    }))
    await expect(chat({
      apiKey: 'k', model: 'm', system: 's', messages: [{ role: 'user', content: 'hi' }],
    })).rejects.toThrowError(ClaudeApiError)
  })

  it('throws ClaudeApiError when the API refuses the request (HTTP 200, stop_reason refusal)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ stop_reason: 'refusal', content: [] }),
    }))
    await expect(chat({
      apiKey: 'k', model: 'm', system: 's', messages: [{ role: 'user', content: 'hi' }],
    })).rejects.toThrowError(ClaudeApiError)
  })

  it('still returns text when stop_reason is max_tokens (truncated but not a refusal)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ stop_reason: 'max_tokens', content: [{ type: 'text', text: 'partial...' }] }),
    }))
    const text = await chat({
      apiKey: 'k', model: 'm', system: 's', messages: [{ role: 'user', content: 'hi' }],
    })
    expect(text).toBe('partial...')
  })
})
