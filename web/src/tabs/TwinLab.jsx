import { useState } from 'react'
import {
  ResponsiveContainer, ComposedChart, Line, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ReferenceArea,
} from 'recharts'
import { fmtUSD, fmtUSDk } from '../lib/finance.js'

function Person({ x, y, fill, size = 1 }) {
  return (
    <g transform={`translate(${x},${y}) scale(${size})`}>
      <circle cx="0" cy="-7" r="6.5" fill={fill} />
      <path d="M -10 13 A 10 8.5 0 0 1 10 13 Z" fill={fill} />
    </g>
  )
}

// Slide-style illustration of the matching approach. The teal participants on
// the left get matched to twins inside the gray pool on the right; lines move
// with the participant selected below.
function MatchingFigure({ selected, examples }) {
  const COLS = 9
  const ROWS = 5
  const gridX = (c) => 330 + c * 62
  const gridY = (r) => 56 + r * 50
  const partY = (i) => 48 + i * 42

  const twinCells = (i) => {
    const base = (i * 7 + 3) % (COLS * ROWS)
    return [base, (base + 13) % (COLS * ROWS), (base + 27) % (COLS * ROWS)]
  }
  const twins = twinCells(selected)

  return (
    <svg className="mech-svg" viewBox="0 0 900 310" role="img"
      aria-label="Participants matched to digital twins inside a large worker pool">
      <text x="60" y="20" fontSize="13" fontWeight="700" fill="#231f20"
        fontFamily="'Source Sans 3', sans-serif" textAnchor="start">
        Program participants
      </text>
      <text x="330" y="20" fontSize="13" fontWeight="700" fill="#231f20"
        fontFamily="'Source Sans 3', sans-serif" textAnchor="start">
        40,000 synthetic workers (170 million in the real tax data)
      </text>

      {examples.map((e, i) => (
        <g key={i} style={{ opacity: i === selected ? 1 : 0.45, transition: 'opacity 0.3s' }}>
          <Person x={78} y={partY(i)} fill="#29b6a4" size={i === selected ? 1.25 : 1} />
          <text x={52} y={partY(i) + 5} fontSize="12.5" fontWeight="700" fill="#168376"
            fontFamily="'Source Sans 3', sans-serif" textAnchor="end">
            #{e.participant.id}
          </text>
        </g>
      ))}

      {Array.from({ length: COLS * ROWS }, (_, k) => {
        const isTwin = twins.includes(k)
        return (
          <Person key={k} x={gridX(k % COLS)} y={gridY(Math.floor(k / COLS))}
            fill={isTwin ? '#1f4e6e' : '#c9cdce'} size={isTwin ? 1.15 : 0.9} />
        )
      })}

      {twins.map((k) => (
        <line key={k} x1={92} y1={partY(selected)}
          x2={gridX(k % COLS) - 13} y2={gridY(Math.floor(k / COLS))}
          stroke="#1f4e6e" strokeWidth="1.4" style={{ transition: 'all 0.3s' }} />
      ))}

      <text x="450" y="300" fontSize="12.5" fontStyle="italic" fill="#168376"
        fontFamily="'Source Sans 3', sans-serif" textAnchor="middle">
        Match on age, sex, race, state, and prior earnings history
      </text>
    </svg>
  )
}

export default function TwinLab({ data }) {
  const [exIdx, setExIdx] = useState(0)
  const ex = data.examples[exIdx]

  const k = ex.twins.length
  const series = data.eventTime.map((t, i) => {
    const vals = ex.twins.map((tw) => tw.earnings[i])
    const mean = vals.reduce((s, v) => s + v, 0) / k
    const sd = Math.sqrt(vals.reduce((s, v) => s + (v - mean) ** 2, 0) / (k - 1))
    const half = 1.96 * sd / Math.sqrt(k)
    return {
      year: t,
      Participant: ex.participant.earnings[i],
      'Twin average': Math.round(mean),
      ci: [Math.round(mean - half), Math.round(mean + half)],
    }
  })

  return (
    <>
      <p className="note">
        Everything on this tab runs on a <b>fully simulated population of{' '}
        {data.populationSize.toLocaleString()} synthetic workers</b> with a known,
        built-in treatment effect, so we can test whether matching recovers the truth.
        Matching follows the published recipe of {data.kTwins} twins per participant with the
        same sex, race, state, and earnings ventile in the 3 years before the program,
        nearest on age. Code in the repo (<code>pipeline/simulate.py</code>).
      </p>

      <div className="card">
        <h2>Build a control group without a randomized trial</h2>
        <p className="sub">
          Pick a program participant below. Their “digital twins” are non-participants who
          look identical on observed characteristics, and the twins’ later earnings
          estimate what the participant would have earned without the program.
        </p>
        <MatchingFigure selected={exIdx} examples={data.examples} />
        <div className="person-row">
          {data.examples.map((e, i) => (
            <button key={i} className={`person ${i === exIdx ? 'selected' : ''}`} onClick={() => setExIdx(i)}>
              <div className="t">Participant #{e.participant.id}</div>
              <div className="d">{e.participant.age}, {e.participant.sex}, {e.participant.state}</div>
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
              <ComposedChart data={series} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eceff0" />
                <XAxis dataKey="year" type="number" domain={['dataMin', 'dataMax']}
                  tickCount={11} tick={{ fontSize: 12 }}
                  label={{ value: 'years relative to program', fontSize: 11.5, position: 'insideBottom', offset: -2 }} />
                <YAxis tickFormatter={fmtUSDk} tick={{ fontSize: 12 }} domain={['auto', 'auto']} />
                <Tooltip formatter={(v) => (Array.isArray(v) ? `${fmtUSD(v[0])} to ${fmtUSD(v[1])}` : fmtUSD(v))} />
                <Legend wrapperStyle={{ fontSize: 13 }} />
                <ReferenceArea x1={-0.5} x2={0.5} fill="#e8e8e8" fillOpacity={0.7}
                  label={{ value: 'program year', fontSize: 10.5, fill: '#9aa0a3', position: 'insideTop' }} />
                <Area dataKey="ci" name="95% confidence interval" fill="#1f4e6e"
                  fillOpacity={0.13} stroke="none" activeDot={false} legendType="rect" />
                <Line dataKey="Participant" stroke="#168376" strokeWidth={2.4} dot={{ r: 2.5 }} />
                <Line dataKey="Twin average" stroke="#1f4e6e" strokeWidth={2.4} dot={{ r: 2.5 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

    </>
  )
}
