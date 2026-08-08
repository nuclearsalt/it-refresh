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
      model: 'claude-sonnet-5', max_tokens: 1024, system: 'be helpful',
      messages: [{ role: 'user', content: 'hi' }],
    })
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
})
