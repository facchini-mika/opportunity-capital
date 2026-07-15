import { useEffect, useState } from 'react'
import { Analytics } from '@vercel/analytics/react'
import LockScreen, { isUnlocked } from './LockScreen.jsx'
import Overview from './tabs/Overview.jsx'
import ProgramExplorer from './tabs/ProgramExplorer.jsx'
import TwinLab from './tabs/TwinLab.jsx'
import Calculator from './tabs/Calculator.jsx'
import Methods from './tabs/Methods.jsx'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'programs', label: 'Program Explorer' },
  { id: 'twins', label: 'Digital Twin Lab' },
  { id: 'returns', label: 'Returns Calculator' },
  { id: 'methods', label: 'Methods & About' },
]

export default function App() {
  const [unlocked, setUnlocked] = useState(isUnlocked)
  const [tab, setTab] = useState('overview')
  const [data, setData] = useState(null)

  useEffect(() => {
    if (!unlocked) return
    Promise.all(
      ['programs', 'twinlab', 'presets', 'fading'].map((f) =>
        fetch(`/data/${f}.json`).then((r) => r.json()),
      ),
    ).then(([programs, twinlab, presets, fading]) =>
      setData({ programs, twinlab, presets, fading }))
  }, [unlocked])

  if (!unlocked) return <LockScreen onUnlock={() => setUnlocked(true)} />

  return (
    <>
      <div className="header">
        <h1>Opportunity Capital Explorer</h1>
        <p>
          Measuring and financing the impact of workforce-training programs, from
          digital-twins matching to investor returns
        </p>
        <nav className="tabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>
      <div className="main">
        {!data ? (
          <p style={{ color: 'var(--muted)' }}>Loading data…</p>
        ) : (
          <>
            {tab === 'overview' && (
              <Overview fading={data.fading} programs={data.programs} onNavigate={setTab} />
            )}
            {tab === 'programs' && <ProgramExplorer data={data.programs} />}
            {tab === 'twins' && <TwinLab data={data.twinlab} />}
            {tab === 'returns' && <Calculator presets={data.presets} />}
            {tab === 'methods' && <Methods />}
          </>
        )}
      </div>
      <Analytics />
    </>
  )
}
