import { useState } from 'react'
import {
  ResponsiveContainer, LineChart, Line, ScatterChart, Scatter, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ReferenceLine, ReferenceArea,
} from 'recharts'
import { fmtUSD, fmtUSDk } from '../lib/finance.js'

const CONF_LABELS = {
  none: 'No unobserved confounding',
  moderate: 'Moderate confounding',
  strong: 'Strong confounding',
}

export default function TwinLab({ data }) {
  const [exIdx, setExIdx] = useState(0)
  const [conf, setConf] = useState('none')
  const ex = data.examples[exIdx]

  const twinMean = ex.participant.earnings.map(
    (_, i) => ex.twins.reduce((s, t) => s + t.earnings[i], 0) / ex.twins.length,
  )
  const series = data.eventTime.map((t, i) => ({
    year: t,
    Participant: ex.participant.earnings[i],
    'Twin average': Math.round(twinMean[i]),
  }))

  const scatter = data.scatter[conf]
  const maxAxis = 24000

  return (
    <>
      <p className="note">
        Everything on this tab runs on a <b>fully simulated population of{' '}
        {data.populationSize.toLocaleString()} synthetic workers</b> with a known,
        built-in treatment effect, so we can test whether matching recovers the truth.
        Matching follows the published recipe: {data.kTwins} twins per participant with the
        same sex, race, state, and earnings ventile in the 3 years before the program,
        nearest on age. Code in the repo (<code>pipeline/simulate.py</code>).
      </p>

      <div className="card">
        <h2>1 · Build a control group without a randomized trial</h2>
        <p className="sub">
          Pick a program participant: their “digital twins” are non-participants who look
          identical on observed characteristics. The twins’ later earnings estimate what
          the participant would have earned without the program.
        </p>
        <div className="person-row">
          {data.examples.map((e, i) => (
            <button key={i} className={`person ${i === exIdx ? 'selected' : ''}`} onClick={() => setExIdx(i)}>
              <div className="t">Participant #{e.participant.id}</div>
              <div className="d">{e.participant.age} · {e.participant.sex} · {e.participant.state}</div>
            </button>
          ))}
        </div>

        <div className="grid2">
          <div>
            <table className="twin-table">
              <thead>
                <tr><th></th><th>Age</th><th>Sex</th><th>Race</th><th>State</th><th>Earnings, year −1</th></tr>
              </thead>
              <tbody>
                <tr className="hl">
                  <td>Participant</td>
                  <td>{ex.participant.age}</td><td>{ex.participant.sex}</td>
                  <td>{ex.participant.race}</td><td>{ex.participant.state}</td>
                  <td>{fmtUSD(ex.participant.earnings[3])}</td>
                </tr>
                {ex.twins.map((t, i) => (
                  <tr key={i}>
                    <td>Twin {i + 1}</td>
                    <td>{t.age}</td><td>{t.sex}</td><td>{t.race}</td><td>{t.state}</td>
                    <td>{fmtUSD(t.earnings[3])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={series} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eceff0" />
                <XAxis dataKey="year" type="number" domain={['dataMin', 'dataMax']}
                  tickCount={11} tick={{ fontSize: 12 }}
                  label={{ value: 'years relative to program', fontSize: 11.5, position: 'insideBottom', offset: -2 }} />
                <YAxis tickFormatter={fmtUSDk} tick={{ fontSize: 12 }} domain={['auto', 'auto']} />
                <Tooltip formatter={(v) => fmtUSD(v)} />
                <Legend wrapperStyle={{ fontSize: 13 }} />
                <ReferenceArea x1={-0.5} x2={0.5} fill="#e8e8e8" fillOpacity={0.7}
                  label={{ value: 'program year', fontSize: 10.5, fill: '#9aa0a3', position: 'insideTop' }} />
                <Line dataKey="Participant" stroke="#168376" strokeWidth={2.4} dot={{ r: 2.5 }} />
                <Line dataKey="Twin average" stroke="#1f4e6e" strokeWidth={2.4} dot={{ r: 2.5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>2 · Does matching recover the truth?</h2>
        <p className="sub">
          Each dot is one simulated program with a known true earnings effect (x-axis) and
          the effect the matching method estimates (y-axis). On the 45° line, matching is
          perfect. Then try switching on unobserved confounding, e.g. participants being
          more motivated in ways the data cannot see.
        </p>
        <div style={{ marginBottom: 12 }}>
          <div className="seg">
            {Object.keys(CONF_LABELS).map((k) => (
              <button key={k} className={conf === k ? 'active' : ''} onClick={() => setConf(k)}>
                {CONF_LABELS[k]}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={330}>
          <ScatterChart margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eceff0" />
            <XAxis type="number" dataKey="truth" domain={[0, maxAxis]} tickFormatter={fmtUSDk}
              tick={{ fontSize: 12 }}
              label={{ value: 'True effect (built into simulation)', fontSize: 12, position: 'insideBottom', offset: -4 }} />
            <YAxis type="number" dataKey="estimate" domain={[0, maxAxis]}
              ticks={[0, 6000, 12000, 18000, 24000]} tickFormatter={fmtUSDk}
              tick={{ fontSize: 12 }}
              label={{ value: 'Digital-twins estimate', fontSize: 12, angle: -90, position: 'insideLeft' }} />
            <Tooltip formatter={(v) => fmtUSD(v)} />
            <ReferenceLine segment={[{ x: 0, y: 0 }, { x: maxAxis, y: maxAxis }]}
              stroke="#c9cdce" strokeDasharray="6 4" />
            <Scatter data={scatter} fill="#168376" />
          </ScatterChart>
        </ResponsiveContainer>
        <p className="sub" style={{ marginTop: 8 }}>
          {conf === 'none' && 'Selection depends only on observed characteristics → estimates sit on the 45° line: matching reproduces the experimental answer, as in the Year Up validation.'}
          {conf === 'moderate' && 'An unobserved trait now nudges both enrollment and earnings growth → estimates drift above the line: modest over-statement of program impact.'}
          {conf === 'strong' && 'Strong selection on unobservables → estimates are badly biased. The method’s credibility rests on rich observables (detailed earnings histories) making this scenario unlikely, and on validation against real RCTs.'}
        </p>
      </div>
    </>
  )
}
