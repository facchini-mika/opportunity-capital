import { useState } from 'react'

const PASSWORD = 'opportunity-facchini'
const KEY = 'oc-explorer-unlocked'

export function isUnlocked() {
  try {
    return sessionStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export default function LockScreen({ onUnlock }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    if (value === PASSWORD) {
      try { sessionStorage.setItem(KEY, '1') } catch { /* ignore */ }
      onUnlock()
    } else {
      setError(true)
    }
  }

  return (
    <div className="lock">
      <form className="lock-card" onSubmit={submit}>
        <div className="lock-rule" />
        <h1>Opportunity Capital Explorer</h1>
        <p className="lock-sub">
          Measuring and financing the impact of workforce-training programs. This
          preview is password protected, enter the password to continue.
        </p>
        <input
          type="password"
          className={`lock-input ${error ? 'error' : ''}`}
          placeholder="Password"
          value={value}
          autoFocus
          aria-label="Password"
          onChange={(e) => { setValue(e.target.value); setError(false) }}
        />
        {error && <div className="lock-error">Incorrect password, please try again.</div>}
        <button type="submit" className="lock-btn">Enter</button>
        <p className="lock-disclaimer">
          This is a personal student project by Mika Facchini and is not affiliated
          with or endorsed by Opportunity Insights. It is an independent, interactive
          companion to their Opportunity Markets research; see Methods &amp; About inside
          for sources and details.
        </p>
      </form>
    </div>
  )
}
