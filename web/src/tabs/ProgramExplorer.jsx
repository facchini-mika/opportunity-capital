import { useState } from 'react'
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, ComposedChart, Area,
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ReferenceLine, ReferenceArea,
} from 'recharts'
import { fmtUSD, fmtUSDk } from '../lib/finance.js'

const COLORS = { treat: '#168376', twins: '#1f4e6e', diff: '#7b4fa6', truth: '#f2a33c', control: '#f2a33c' }

// Descriptions drawn from Chetty's Opportunity Capital presentation transcript
// (program name and site labels corrected from the transcript's mishearings).
const COHORT_INFO = `Matching gives a real-time read on effectiveness as conditions change. A randomized trial covers only one cohort: for Year Up, the 2014 participants, whose earnings rose by about $9,000 per year. Because matching needs no trial, we can estimate the gain year after year. The 2008 cohort gained roughly $3,000 per year, and effectiveness rose steadily to about $12,000 per year by 2018, even better than the 2014 trial. That is evidence of learning by doing: the program getting more effective over time, which we can measure only because we are not relying on the randomized trial alone.`
const SITE_INFO = `The same returns can be broken down by the city where a program operates. In some sites (Site A) the program becomes steadily more effective over time, just as at the national level. In others (Site B) it flatlines, with no significant gains in earnings and some recent years producing only small impacts. This is useful information: the provider can ask what is different between Site B and Site A and retool the weaker site, creating an innovation feedback loop like the one in the private sector.`

function InfoDot({ text }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="info-wrap">
      <button type="button" className="info-dot" aria-label="More information"
        aria-expanded={open} onClick={() => setOpen((o) => !o)} onBlur={() => setOpen(false)}>
        i
      </button>
      <span className={`info-pop ${open ? 'open' : ''}`} role="tooltip">{text}</span>
    </span>
  )
}

function fitLine(points) {
  const n = points.length
  const mx = points.reduce((s, p) => s + p.x, 0) / n
  const my = points.reduce((s, p) => s + p.y, 0) / n
  const b = points.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0)
    / points.reduce((s, p) => s + (p.x - mx) ** 2, 0)
  return (x) => my + b * (x - mx)
}

const enrollBandProps = (year) => ({
  x1: year - 0.5, x2: year + 0.5, fill: '#e8e8e8', fillOpacity: 0.7,
  label: { value: 'participants enrolled', fontSize: 10.5, fill: '#9aa0a3', position: 'insideTop' },
})

export default function ProgramExplorer({ data }) {
  const evaluated = data.evaluated
  const names = Object.keys(evaluated)
  const [selected, setSelected] = useState(names[0])
  const [compareTo, setCompareTo] = useState('twins') // 'twins' | 'rct'
  const p = evaluated[selected]
  const hasRct = Boolean(p.rctControl)
  const mode = hasRct ? compareTo : 'twins'
  const startYear = p.years[4]

  const overview = names.map((n) => ({
    name: n === 'Western Governors University' ? 'WGU' : n,
    'Earnings gain per year': evaluated[n].gain,
    'One-time upfront cost': evaluated[n].cost,
  }))

  const trajectory = p.years.map((y, i) => ({
    year: y,
    Participants: p.treatment[i],
    ...(mode === 'twins'
      ? { 'Digital twins': p.twins[i] }
      : { 'RCT control': p.rctControl[i] }),
  }))

  const valueAdded = p.years.map((y, i) => ({
    year: y,
    'Digital-twins estimate': p.valueAdded[i],
    ci: [p.valueAddedLo[i], p.valueAddedHi[i]],
    ...(hasRct ? { 'RCT estimate': p.rctEffect[i] } : {}),
    'True effect (calibration)': p.trueEffect[i],
  }))

  const vintages = p.vintages
    ? Object.entries(p.vintages).map(([y, v]) => ({ year: Number(y), impact: v }))
    : null

  const sites = p.sites
    ? Object.entries(p.sites).map(([site, d]) => {
        const pts = Object.entries(d).map(([y, v]) => ({ x: Number(y), y: v }))
        const fit = fitLine(pts)
        return { site, pts, trend: pts.map(({ x }) => ({ x, y: Math.round(fit(x)) })) }
      })
    : null

  return (
    <>
      <p className="note">
        Program names are real and come from the Workforce Almanac (via Harvard EC50). Impact detail
        is available only for the four programs with public evaluations; their earnings
        trajectories are simulated illustrations calibrated to published estimates.
        See Methods &amp; About for details.
      </p>

      <div className="card">
        <h2>Evaluated programs at a glance</h2>
        <p className="sub">
          Filled bars show the recurring earnings gain per participant and year. Hollow
          bars show the one-time upfront cost, paid only once. Click a program below to
          inspect it.
        </p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={overview} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eceff0" />
            <XAxis dataKey="name" tick={{ fontSize: 12.5 }} />
            <YAxis tickFormatter={fmtUSDk} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => fmtUSD(v)} />
            <Legend wrapperStyle={{ fontSize: 13 }} payload={[
              { value: 'Earnings gain per year', type: 'square', color: COLORS.treat },
              { value: 'One-time upfront cost', type: 'square', color: '#9aa0a3' },
            ]} />
            <Bar dataKey="Earnings gain per year" fill={COLORS.treat} radius={[3, 3, 0, 0]} />
            <Bar dataKey="One-time upfront cost" fill="#ffffff" stroke="#9aa0a3"
              strokeWidth={1.5} strokeDasharray="4 3" radius={[3, 3, 0, 0]} />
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
            <img className="logo" src={`/logos/${evaluated[n].slug}.png`} alt={`${n} logo`} />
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
        <p className="sub">{p.model}. {p.evidence}. <i>{p.source}</i></p>
        <div className="meta-row">
          <div className="kpi"><div className="v">{fmtUSD(p.cost)}</div><div className="l">Upfront cost</div></div>
          <div className="kpi"><div className="v">+{fmtUSD(p.gain)}/yr</div><div className="l">Published gain (ground truth)</div></div>
          <div className="kpi"><div className="v">+{fmtUSD(p.estimate)}/yr</div><div className="l">Recovered by twin matching</div></div>
          <div className="kpi">
            <div className="v">{p.estimate - p.gain >= 0 ? '+' : '−'}{fmtUSD(Math.abs(p.estimate - p.gain))}/yr</div>
            <div className="l">Simulation error</div>
          </div>
        </div>
        <p className="sub" style={{ margin: '10px 0 0' }}>
          The published gain comes from the public evidence and is built into the
          simulation as the true effect. Twin matching recovers it up to a simulation
          error of {fmtUSD(Math.abs(p.estimate - p.gain))}/yr, which lies inside the 95%
          confidence interval of ±{fmtUSD(p.estimateCI)} and is not statistically
          significant.
        </p>
        {hasRct && (
          <div style={{ marginTop: 10 }}>
            <div className="seg">
              <button className={mode === 'rct' ? 'active' : ''} onClick={() => setCompareTo('rct')}>
                vs. RCT control group
              </button>
              <button className={mode === 'twins' ? 'active' : ''} onClick={() => setCompareTo('twins')}>
                vs. matched digital twins
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="grid2">
        <div className="card">
          <h3>
            Mean earnings of participants vs. {mode === 'twins' ? 'matched digital twins' : 'the randomized control group'}
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={trajectory} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eceff0" />
              <XAxis dataKey="year" type="number" domain={['dataMin', 'dataMax']}
                tickCount={11} tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={fmtUSDk} tick={{ fontSize: 12 }} domain={['auto', 'auto']} />
              <Tooltip formatter={(v) => fmtUSD(v)} />
              <Legend wrapperStyle={{ fontSize: 13 }} />
              <ReferenceArea {...enrollBandProps(startYear)} />
              <Line dataKey="Participants" stroke={COLORS.treat} strokeWidth={2.4} dot={{ r: 2.5 }} />
              {mode === 'twins' ? (
                <Line dataKey="Digital twins" stroke={COLORS.twins} strokeWidth={2.4} dot={{ r: 2.5 }} />
              ) : (
                <Line dataKey="RCT control" stroke={COLORS.control} strokeWidth={2.4} dot={{ r: 2.5 }} />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3>{hasRct ? 'Value added, matching vs. randomized trial estimates' : 'Value added as the difference between participants and twins'}</h3>
          <ResponsiveContainer width="100%" height={260}>
            <ComposedChart data={valueAdded} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eceff0" />
              <XAxis dataKey="year" type="number" domain={['dataMin', 'dataMax']}
                tickCount={11} tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={fmtUSDk} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => (Array.isArray(v) ? `${fmtUSD(v[0])} to ${fmtUSD(v[1])}` : fmtUSD(v))} />
              <Legend wrapperStyle={{ fontSize: 13 }} />
              <ReferenceArea {...enrollBandProps(startYear)} />
              <ReferenceLine y={0} stroke="#c9cdce" />
              <Area dataKey="ci" name="95% confidence interval" fill={COLORS.diff}
                fillOpacity={0.3} stroke={COLORS.diff} strokeOpacity={0.5}
                strokeWidth={1} activeDot={false} legendType="rect" />
              <Line dataKey="Digital-twins estimate" stroke={COLORS.diff} strokeWidth={2.4} dot={{ r: 2.5 }} />
              {hasRct && (
                <Line dataKey="RCT estimate" stroke={COLORS.truth} strokeWidth={2}
                  strokeDasharray="6 4" dot={false} />
              )}
              <Line dataKey="True effect (calibration)" stroke="#b2b5b7" strokeWidth={1.6}
                strokeDasharray="2 4" dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {vintages && (
          <div className="card">
            <h3>Impact by cohort of enrollment, measured in real time<InfoDot text={COHORT_INFO} /></h3>
            <ResponsiveContainer width="100%" height={240}>
              <ScatterChart margin={{ top: 8, right: 16, left: 8, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eceff0" />
                <XAxis dataKey="year" type="number" domain={[2007, 2019]}
                  ticks={[2008, 2010, 2012, 2014, 2016, 2018]} tick={{ fontSize: 12 }} />
                <YAxis dataKey="impact" tickFormatter={fmtUSDk} tick={{ fontSize: 12 }}
                  domain={[0, 14000]} />
                <Tooltip formatter={(v) => fmtUSD(v)} />
                <Scatter data={vintages} fill={COLORS.diff} name="Earnings impact (1 yr post-program)" />
              </ScatterChart>
            </ResponsiveContainer>
            <p className="sub" style={{ marginTop: 6, marginBottom: 0 }}>
              Because matching needs no trial, effectiveness can be tracked cohort by
              cohort. Year Up's measured impact roughly quadrupled between 2008 and 2018.
            </p>
          </div>
        )}

        {sites && (
          <div className="card">
            <h3>One site improves while another flatlines<InfoDot text={SITE_INFO} /></h3>
            <ResponsiveContainer width="100%" height={240}>
              <ComposedChart margin={{ top: 8, right: 16, left: 8, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eceff0" />
                <XAxis dataKey="x" type="number" domain={[2007, 2019]}
                  ticks={[2008, 2010, 2012, 2014, 2016, 2018]} tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={fmtUSDk} tick={{ fontSize: 12 }} domain={[0, 16000]} />
                <Tooltip formatter={(v) => fmtUSD(v)} />
                <Legend wrapperStyle={{ fontSize: 13 }} />
                {sites.map(({ site, pts }, i) => (
                  <Scatter key={site} name={site} data={pts} dataKey="y"
                    fill={i === 0 ? COLORS.treat : COLORS.truth} />
                ))}
                {sites.map(({ site, trend }, i) => (
                  <Line key={`${site}-trend`} data={trend} dataKey="y" legendType="none"
                    stroke={i === 0 ? COLORS.treat : COLORS.truth} strokeWidth={1.8}
                    dot={false} activeDot={false} tooltipType="none" />
                ))}
              </ComposedChart>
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
