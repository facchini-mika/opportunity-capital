import { useState } from 'react'
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ReferenceLine,
} from 'recharts'
import { fmtUSD, fmtUSDk } from '../lib/finance.js'

const COLORS = { treat: '#168376', twins: '#1f4e6e', diff: '#7b4fa6', truth: '#f2a33c' }

export default function ProgramExplorer({ data }) {
  const evaluated = data.evaluated
  const names = Object.keys(evaluated)
  const [selected, setSelected] = useState(names[0])
  const p = evaluated[selected]

  const overview = names.map((n) => ({
    name: n === 'Western Governors University' ? 'WGU' : n,
    fullName: n,
    'Annual earnings gain': evaluated[n].gain,
    'Upfront cost': evaluated[n].cost,
  }))

  const trajectory = p.years.map((y, i) => ({
    year: y,
    Participants: p.treatment[i],
    'Digital twins': p.twins[i],
  }))

  const valueAdded = p.years.map((y, i) => ({
    year: y,
    'Matching estimate': p.valueAdded[i],
    'True effect (calibration)': p.trueEffect[i],
  }))

  const vintages = p.vintages
    ? Object.entries(p.vintages).map(([y, v]) => ({ year: y, 'Earnings gain': v }))
    : null

  const sites = p.sites
    ? Object.keys(Object.values(p.sites)[0]).map((y) => ({
        year: y,
        ...Object.fromEntries(Object.entries(p.sites).map(([s, d]) => [s, d[y]])),
      }))
    : null

  return (
    <>
      <p className="note">
        Program names are real (source: Workforce Almanac, via Harvard EC50). Impact detail
        is available only for the four programs with public evaluations; their earnings
        trajectories are <b>simulated illustrations calibrated to published estimates</b>.
        See Methods &amp; About for details.
      </p>

      <div className="card">
        <h2>Evaluated programs at a glance</h2>
        <p className="sub">
          Steady-state annual earnings gain per participant vs. one-time upfront cost.
          Click a program below to inspect it.
        </p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={overview} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eceff0" />
            <XAxis dataKey="name" tick={{ fontSize: 12.5 }} />
            <YAxis tickFormatter={fmtUSDk} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => fmtUSD(v)} />
            <Legend wrapperStyle={{ fontSize: 13 }} />
            <Bar dataKey="Annual earnings gain" fill={COLORS.treat} radius={[3, 3, 0, 0]} />
            <Bar dataKey="Upfront cost" fill="#b2b5b7" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="prog-cards" style={{ marginBottom: 18 }}>
        {names.map((n) => (
          <button
            key={n}
            className={`prog-card ${selected === n ? 'selected' : ''}`}
            onClick={() => setSelected(n)}
          >
            <div className="name">{n}</div>
            <div className="sector">{evaluated[n].sector}</div>
            <div className="impact">+{fmtUSD(evaluated[n].gain)}/yr</div>
          </button>
        ))}
      </div>

      <div className="card">
        <h2>
          {selected}
          <span className="badge">simulated illustration</span>
        </h2>
        <p className="sub">{p.model} · {p.evidence} · <i>{p.source}</i></p>
        <div className="meta-row">
          <div className="kpi"><div className="v">{fmtUSD(p.cost)}</div><div className="l">Upfront cost</div></div>
          <div className="kpi"><div className="v">+{fmtUSD(p.gain)}/yr</div><div className="l">Published gain</div></div>
          <div className="kpi"><div className="v">+{fmtUSD(p.estimate)}/yr</div><div className="l">Twins estimate (sim.)</div></div>
        </div>
      </div>

      <div className="grid2">
        <div className="card">
          <h3>Mean earnings: participants vs. matched digital twins</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={trajectory} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eceff0" />
              <XAxis dataKey="year" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={fmtUSDk} tick={{ fontSize: 12 }} domain={['auto', 'auto']} />
              <Tooltip formatter={(v) => fmtUSD(v)} />
              <Legend wrapperStyle={{ fontSize: 13 }} />
              <ReferenceLine x={p.years[4]} stroke="#c9cdce" strokeDasharray="4 4"
                label={{ value: 'program year', fontSize: 11, fill: '#9aa0a3', position: 'top' }} />
              <Line dataKey="Participants" stroke={COLORS.treat} strokeWidth={2.4} dot={false} />
              <Line dataKey="Digital twins" stroke={COLORS.twins} strokeWidth={2.4} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3>Value added: difference between participants and twins</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={valueAdded} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eceff0" />
              <XAxis dataKey="year" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={fmtUSDk} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => fmtUSD(v)} />
              <Legend wrapperStyle={{ fontSize: 13 }} />
              <ReferenceLine y={0} stroke="#c9cdce" />
              <Line dataKey="Matching estimate" stroke={COLORS.diff} strokeWidth={2.4} dot={{ r: 2.5 }} />
              <Line dataKey="True effect (calibration)" stroke={COLORS.truth} strokeWidth={2}
                strokeDasharray="6 4" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {vintages && (
          <div className="card">
            <h3>Program effectiveness by vintage (as cited for Year Up)</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={vintages} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eceff0" />
                <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={fmtUSDk} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => fmtUSD(v)} />
                <Bar dataKey="Earnings gain" fill={COLORS.treat} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {sites && (
          <div className="card">
            <h3>Site-level divergence: one site improves, one flatlines</h3>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={sites} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eceff0" />
                <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={fmtUSDk} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => fmtUSD(v)} />
                <Legend wrapperStyle={{ fontSize: 13 }} />
                <Line dataKey="Site A" stroke={COLORS.treat} strokeWidth={2.4} dot={{ r: 2.5 }} />
                <Line dataKey="Site B" stroke={COLORS.truth} strokeWidth={2.4} dot={{ r: 2.5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="card">
        <h2>The wider landscape: 5,000+ job-training programs in America</h2>
        <p className="sub">
          A sample of real programs (Workforce Almanac). Most have never had a rigorous
          impact evaluation. That is exactly the information gap digital-twins matching is meant to close.
        </p>
        <div className="chip-cloud">
          {data.directory
            .filter((n) => !(n in evaluated))
            .map((n) => <span key={n} className="chip">{n}</span>)}
        </div>
      </div>
    </>
  )
}
