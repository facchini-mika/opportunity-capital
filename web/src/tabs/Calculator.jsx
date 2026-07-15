import { useMemo, useState } from 'react'
import {
  ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ReferenceLine,
} from 'recharts'
import { irr, npv, fmtUSD, fmtUSDk, fmtPct } from '../lib/finance.js'

export default function Calculator({ presets }) {
  const [presetId, setPresetId] = useState(presets[0].id)
  const [params, setParams] = useState(() => toParams(presets[0]))

  function toParams(p) {
    return {
      investment: p.investment,
      earningsGain: p.earningsGain,
      taxRate: p.taxRate,
      horizon: p.horizon,
      philanthropyShare: p.philanthropyShare,
      pellTotal: p.pellPerYear * p.pellYears,
      escalation: p.escalation ?? 0,
    }
  }

  function applyPreset(p) {
    setPresetId(p.id)
    setParams(toParams(p))
  }

  function set(key, value) {
    setPresetId(null)
    setParams((prev) => ({ ...prev, [key]: value }))
  }

  const preset = presets.find((p) => p.id === presetId)

  const result = useMemo(() => {
    const upfront = params.investment * (1 - params.philanthropyShare) - params.pellTotal
    const dividend = params.earningsGain * params.taxRate
    const cashflows = [
      -upfront,
      ...Array.from({ length: params.horizon }, (_, i) => dividend * Math.pow(1 + params.escalation, i)),
    ]
    const rate = upfront > 0 ? irr(cashflows) : null
    let cum = -upfront
    let payback = null
    const chart = cashflows.map((cf, t) => {
      if (t > 0) cum += cf
      if (payback === null && cum >= 0 && t > 0) payback = t
      return { year: t, 'Cash flow': Math.round(cf), Cumulative: Math.round(cum) }
    })
    const totalDividends = cashflows.slice(1).reduce((s, cf) => s + cf, 0)
    return {
      upfront, dividend, rate, payback, chart,
      npv3: npv(0.03, cashflows),
      total: totalDividends - upfront,
    }
  }, [params])

  return (
    <>
      <p className="note">
        An investor funds training upfront, participants earn more and automatically pay
        more income and sales tax, and the government recycles that incremental tax
        revenue back to the investor as a dividend. Scenarios below mirror the worked
        examples in the presentation; move any slider to explore.
      </p>

      <div className="preset-row">
        {presets.map((p) => (
          <button key={p.id} className={`preset ${presetId === p.id ? 'selected' : ''}`}
            onClick={() => applyPreset(p)}>
            <div className="t">{p.name} (cited {p.citedIRR}% IRR)</div>
            <div className="d">{p.description}</div>
          </button>
        ))}
      </div>

      <div className="grid2">
        <div className="card">
          <h2>Assumptions</h2>
          <p className="sub">{preset ? preset.description : 'Custom scenario'}</p>

          <Slider label="Program cost per participant" value={params.investment}
            min={2000} max={30000} step={500} fmt={fmtUSD}
            onChange={(v) => set('investment', v)} />
          <Slider label="Annual earnings gain" value={params.earningsGain}
            min={0} max={20000} step={250} fmt={(v) => `${fmtUSD(v)}/yr`}
            onChange={(v) => set('earningsGain', v)} />
          <Slider label="Effective tax rate on marginal earnings" value={params.taxRate}
            min={0.02} max={0.30} step={0.001} fmt={(v) => fmtPct(v)}
            onChange={(v) => set('taxRate', v)} />
          <Slider label="Payment horizon" value={params.horizon}
            min={5} max={30} step={1} fmt={(v) => `${v} years`}
            onChange={(v) => set('horizon', v)} />
          <Slider label="Philanthropy share of upfront cost" value={params.philanthropyShare}
            min={0} max={0.8} step={0.01} fmt={(v) => fmtPct(v, 0)}
            onChange={(v) => set('philanthropyShare', v)} />
          <Slider label="Pell grants (total, reduces investor cost)" value={params.pellTotal}
            min={0} max={12000} step={500} fmt={fmtUSD}
            onChange={(v) => set('pellTotal', v)} />
          <Slider label="Dividend escalation (e.g. 2.5% inflation indexing)" value={params.escalation}
            min={0} max={0.04} step={0.005} fmt={(v) => fmtPct(v)}
            onChange={(v) => set('escalation', v)} />
        </div>

        <div className="card">
          <h2>Investor returns</h2>
          <p className="sub">
            Investor pays {fmtUSD(Math.max(result.upfront, 0))} upfront and receives{' '}
            {fmtUSD(result.dividend)} in year 1{params.escalation > 0
              ? `, escalating ${fmtPct(params.escalation)}/yr,` : ''} for {params.horizon} years.
          </p>
          <div style={{ marginBottom: 14 }}>
            <div className={`result-big ${result.rate != null && result.rate < 0 ? 'neg' : ''}`}>
              {result.rate == null ? '∞' : fmtPct(result.rate)}
            </div>
            <div className="result-label">Internal rate of return{preset ? ` (cited ${preset.citedIRR}%)` : ''}</div>
          </div>
          <div className="result-grid">
            <div className="result-cell">
              <div className="v">{fmtUSD(Math.round(result.npv3))}</div>
              <div className="result-label">NPV @ 3%</div>
            </div>
            <div className="result-cell">
              <div className="v">{result.payback ? `${result.payback} yrs` : 'n/a'}</div>
              <div className="result-label">Payback</div>
            </div>
            <div className="result-cell">
              <div className="v">{fmtUSD(Math.round(result.total))}</div>
              <div className="result-label">Total net cash</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <ComposedChart data={result.chart} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eceff0" />
              <XAxis dataKey="year" tick={{ fontSize: 12 }} height={52}
                label={{ value: 'year', fontSize: 11.5, position: 'insideBottom', offset: 8 }} />
              <YAxis tickFormatter={fmtUSDk} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => fmtUSD(v)} />
              <Legend wrapperStyle={{ fontSize: 13, paddingTop: 10 }} />
              <ReferenceLine y={0} stroke="#c9cdce" />
              <Bar dataKey="Cash flow" fill="#168376" radius={[2, 2, 0, 0]} />
              <Line dataKey="Cumulative" stroke="#f2a33c" strokeWidth={2.2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h2>Reading the presets</h2>
        <p className="sub" style={{ marginBottom: 0 }}>
          Preset inputs come straight from the slide footnotes of the Opportunity Capital
          presentation (December 2025). They include a 17% effective federal income tax
          rate ($1,530/yr on a $9,000 gain), 9.9% for Missouri with St. Louis, 7.6% for
          Utah ($1,140/yr on a $15,000 gain), a $3,333/$6,667 philanthropy split, and
          $4,217/yr average Pell grants. The slides describe returns as nominal over 20
          years of payout with a 2.5% inflation rate; since the exact payout timing is
          unpublished, this calculator uses standard end-of-year cash flows, so computed
          IRRs approximate the cited ones within about a point. Philanthropy and Pell
          braiding raise the private IRR because the investor funds only part of the cost
          but receives the full dividend.
        </p>
      </div>
    </>
  )
}

function Slider({ label, value, min, max, step, fmt, onChange }) {
  return (
    <div className="slider-row">
      <label>
        <span>{label}</span>
        <b>{fmt(value)}</b>
      </label>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  )
}
