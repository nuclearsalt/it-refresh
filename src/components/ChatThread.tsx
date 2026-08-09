import type { ChatMessage } from '../data/types'

export default function ChatThread({ messages, reporterName }: { messages: ChatMessage[]; reporterName: string }) {
  return (
    <div className="chat-thread">
      {messages.map((m, i) => (
        <div key={i} className={`card chat-msg chat-${m.role}`}>
          <span className="dim mono">{m.role === 'assistant' ? reporterName : 'You'}: </span>
          {m.content}
        </div>
      ))}
    </div>
  )
}
