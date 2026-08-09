import { useState } from 'react'
import * as storage from '../lib/storage'

const MODELS = ['claude-sonnet-5', 'claude-opus-5', 'claude-haiku-4-5-20251001']

export default function Settings() {
  const [key, setKey] = useState(storage.getApiKey() ?? '')
  const [model, setModel] = useState(storage.getModel())
  const [saved, setSaved] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)

  return (
    <div>
      <h2>Settings</h2>
      <div className="card">
        <label htmlFor="apiKey">Anthropic API key</label>
        <input id="apiKey" type="password" value={key}
          onChange={e => { setKey(e.target.value); setSaved(false) }} />
        <p className="dim">Stored only in this browser. It never leaves this machine except to call the Claude API directly.</p>
        <label htmlFor="model">Model</label>
        <select id="model" value={model} onChange={e => setModel(e.target.value)}>
          {MODELS.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <p>
          <button className="btn btn-primary" onClick={() => {
            storage.setApiKey(key.trim())
            storage.setModel(model)
            setSaved(true)
          }}>Save</button>
          {saved && <span className="chip chip-ok">Saved</span>}
        </p>
      </div>
      <div className="card">
        <button className="btn" onClick={() => {
          if (!confirmClear) { setConfirmClear(true); return }
          storage.clearAll()
          setKey(''); setModel(storage.getModel()); setConfirmClear(false)
        }}>
          {confirmClear ? 'Really clear everything?' : 'Clear all data'}
        </button>
      </div>
    </div>
  )
}
