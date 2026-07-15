import { useEffect, useMemo, useState } from 'react'
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts'

const SANS = "'Source Sans 3', sans-serif"

const SECTIONS = [
  {
    id: 'programs',
    num: '1',
    title: 'Program Explorer',
    desc: 'Compare evaluated workforce-training programs, from earnings trajectories against matched digital twins to effectiveness by cohort and site.',
  },
  {
    id: 'twins',
    num: '2',
    title: 'Digital Twin Lab',
    desc: 'The measurement method, run for real on a simulated population. Build a control group without a randomized trial and see when matching recovers the truth.',
  },
  {
    id: 'returns',
    num: '3',
    title: 'Returns Calculator',
    desc: 'The financing arithmetic that turns a training investment into an asset with a dividend stream. Presets from the presentation and live IRR.',
  },
  {
    id: 'methods',
    num: '4',
    title: 'Methods & About',
    desc: 'What is real, what is simulated, how the simulation works, and the sources behind every number.',
  },
]

const BENEFITS = [
  ['Workers', 'Better jobs and upward mobility'],
  ['Training providers', 'Increased funding for effective programs'],
  ['Businesses', 'More productive workers'],
  ['Investors', 'New source of returns'],
  ['Taxpayers', 'Less government spending on transfers'],
  ['State economies', 'Greater mobility and growth'],
]

function useMediaQuery(query) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setMatch(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [query])
  return match
}

// The hero draws over this much scroll. Short on purpose: it has to finish
// while the card is still fully in view, since nothing pins it there.
const DRAW_RANGE = 200

// 0 → 1 over the first stretch of scroll. Returns a flat 1 when the animation
// is off, so the figure still reads.
function useDrawProgress(enabled) {
  const [p, setP] = useState(0)
  useEffect(() => {
    if (!enabled) {
      setP(1)
      return undefined
    }
    let raf = 0
    const measure = () => {
      raf = 0
      // On a window too tall to offer the full range of scroll, the figure
      // would never finish drawing; show it done instead.
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      if (scrollable < DRAW_RANGE) { setP(1); return }
      setP(Math.max(0, Math.min(1, window.scrollY / DRAW_RANGE)))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure) }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [enabled])
  return p
}

// Hero chart geometry, in viewBox units.
const HW = 560, HH = 340
const HX0 = 56, HX1 = 380, HY0 = 52, HY1 = 268
const HVMIN = 18000, HVMAX = 44000
const HCOL = 392 // annotation column, right of the plot

// A participant's earnings against their matched digital twin, drawn left to
// right as the visitor scrolls: the lines coincide before training, dip in the
// training year, then fan out into the +$9,000 wedge. Simulated Year Up series
// calibrated to the published estimates; the annotated figures are as published.
function TwinDivergenceHero({ p, program }) {
  const { eventTime: et, treatment, twins } = program
  const tMin = et[0], tMax = et[et.length - 1]
  const x = (t) => HX0 + ((t - tMin) / (tMax - tMin)) * (HX1 - HX0)
  const y = (v) => HY1 - ((v - HVMIN) / (HVMAX - HVMIN)) * (HY1 - HY0)

  // Where the participant overtakes the twin. The orange and teal areas meet
  // here, so neither has to twist across the other line.
  const cross = useMemo(() => {
    for (let i = 0; i < et.length - 1; i++) {
      const d0 = treatment[i] - twins[i]
      const d1 = treatment[i + 1] - twins[i + 1]
      if (d0 < 0 && d1 >= 0) {
        const f = d0 / (d0 - d1)
        return {
          i: i + 1,
          t: et[i] + f * (et[i + 1] - et[i]),
          v: treatment[i] + f * (treatment[i + 1] - treatment[i]),
        }
      }
    }
    return { i: 0, t: tMin, v: treatment[0] }
  }, [et, treatment, twins, tMin])

  const pts = (arr) => arr.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ')
  const path = (vals) => `M ${vals.map((v, i) => `${x(et[i]).toFixed(1)} ${y(v).toFixed(1)}`).join(' L ')}`
  const at = (vals) => vals.map((v, i) => [x(et[i]), y(v)])

  const k = cross.i
  const dipArea = pts([
    ...at(twins).slice(0, k),
    [x(cross.t), y(cross.v)],
    ...at(treatment).slice(0, k).reverse(),
  ])
  const gapArea = pts([
    [x(cross.t), y(cross.v)],
    ...at(treatment).slice(k),
    ...at(twins).slice(k).reverse(),
  ])

  // Dot riding the leading edge of the participant line while it draws.
  let lead = null
  if (p > 0 && p < 1) {
    const t = tMin + p * (tMax - tMin)
    const i = Math.max(0, Math.min(et.length - 2, Math.floor(t - tMin)))
    const f = (t - tMin) - i
    lead = { x: x(t), y: y(treatment[i] + f * (treatment[i + 1] - treatment[i])) }
  }

  const reveal = HX0 + p * (HX1 - HX0)
  const gapTop = y(treatment[treatment.length - 1])
  const gapBot = y(twins[twins.length - 1])
  const gapMid = (gapTop + gapBot) / 2
  const dipX = x(0), dipY = y(treatment[et.indexOf(0)])
  const fade = (shown) => ({ opacity: shown ? 1 : 0, transition: 'opacity 0.4s' })

  const cap = { fontFamily: SANS, fontSize: 11.5, fill: '#747577' }
  const head = { fontFamily: SANS, fontSize: 13, fontWeight: 700 }
  const big = { fontFamily: SANS, fontSize: 19, fontWeight: 750, fill: '#168376' }
  const tick = { fontFamily: SANS, fontSize: 11, fill: '#b2b5b7', textAnchor: 'middle' }

  return (
    <svg className="mech-svg" viewBox={`0 0 ${HW} ${HH}`} role="img"
      aria-label="A trainee's earnings and their matched digital twin's earnings track each
        other until training, then diverge to a gap of about $9,000 per year">
      <defs>
        <clipPath id="heroReveal">
          <rect x="0" y="0" width={reveal} height={HH} />
        </clipPath>
      </defs>

      {[20000, 30000, 40000].map((v) => (
        <g key={v}>
          <line x1={HX0} y1={y(v)} x2={HX1} y2={y(v)} stroke="#eceff0" strokeWidth="1" />
          <text x={HX0 - 9} y={y(v) + 4} textAnchor="end" {...tick}>${v / 1000}k</text>
        </g>
      ))}
      <text x="18" y={(HY0 + HY1) / 2} {...tick} fontStyle="italic"
        transform={`rotate(-90 18 ${(HY0 + HY1) / 2})`}>annual earnings</text>

      <line x1={HX0} y1={HY1} x2={HX1} y2={HY1} stroke="#b2b5b7" strokeWidth="1" />
      {[-4, -2, 0, 2, 4, 6].map((t) => (
        <text key={t} x={x(t)} y={HY1 + 15} {...tick} fontSize="10.5">
          {t === 0 ? '0' : t > 0 ? `+${t}` : t}
        </text>
      ))}
      <text x={(HX0 + HX1) / 2} y={HY1 + 31} {...tick} fontSize="10.5" fontStyle="italic">
        years relative to training
      </text>

      <g style={fade(p >= 0.42)}>
        <line x1={dipX} y1={HY0 - 4} x2={dipX} y2={HY1} stroke="#b2b5b7"
          strokeWidth="1" strokeDasharray="3 3" />
        <text x={dipX} y={HY0 - 10} {...tick} fill="#747577" fontSize="10.5">training</text>
      </g>

      <g clipPath="url(#heroReveal)">
        <polygon points={dipArea} fill="#c77f14" fillOpacity="0.28" />
        <polygon points={gapArea} fill="#29b6a4" fillOpacity="0.20" />
        <path d={path(twins)} fill="none" stroke="#b2b5b7" strokeWidth="2" strokeDasharray="5 4" />
        <path d={path(treatment)} fill="none" stroke="#168376" strokeWidth="2.6" />
      </g>
      {lead && <circle cx={lead.x} cy={lead.y} r="3.5" fill="#168376" />}

      <g style={fade(p >= 0.28)}>
        <text x="62" y="92" {...head} fill="#231f20">Matched digital twin</text>
        <text x="62" y="108" {...cap}>Same earnings history, same</text>
        <text x="62" y="123" {...cap}>sector, no training. The lines</text>
        <text x="62" y="138" {...cap}>sit on top of each other.</text>
        {/* diagonal, so it never reads as a second axis */}
        <path d="M 104 147 L 126 214" stroke="#b2b5b7" strokeWidth="1" strokeDasharray="2 3" />
        <circle cx="126" cy="216" r="2" fill="#b2b5b7" />
      </g>

      <g style={fade(p >= 0.5)}>
        <circle cx={dipX} cy={dipY} r="3.5" fill="#c77f14" />
        <path d={`M 222 210 L ${dipX + 8} ${dipY + 2}`} stroke="#c77f14" strokeWidth="1"
          strokeDasharray="2 3" opacity="0.7" />
        <text x="228" y="214" {...head} fill="#c77f14">$10,000 invested</text>
        <text x="228" y="229" {...cap}>per participant, and their</text>
        <text x="228" y="243" {...cap}>earnings dip while training</text>
      </g>

      <g style={fade(p >= 0.9)}>
        <path d={`M ${HCOL - 8} ${gapTop} L ${HCOL - 2} ${gapTop} L ${HCOL - 2} ${gapBot} L ${HCOL - 8} ${gapBot}`}
          fill="none" stroke="#168376" strokeWidth="1.4" />
        <text x={HCOL + 6} y={gapMid - 2} {...big}>+$9,000</text>
        <text x={HCOL + 6} y={gapMid + 14} {...cap}>higher earnings,</text>
        <text x={HCOL + 6} y={gapMid + 28} {...cap}>every year</text>
      </g>

      <g style={fade(p >= 0.99)}>
        <line x1={HCOL + 12} y1="182" x2={HCOL + 12} y2="204" stroke="#b2b5b7" strokeWidth="1" />
        <path d={`M ${HCOL + 8} 200 L ${HCOL + 12} 207 L ${HCOL + 16} 200 z`} fill="#b2b5b7" />
        <text x={HCOL + 6} y="228" {...big}>13.8%</text>
        <text x={HCOL + 6} y="244" {...cap}>return to investors,</text>
        <text x={HCOL + 6} y="258" {...cap}>paid out of the taxes</text>
        <text x={HCOL + 6} y="272" {...cap}>on that gain</text>
      </g>

      <text x={HW / 2} y="334" {...tick} style={fade(p < 0.05)}>scroll ↓</text>
    </svg>
  )
}

function MechanismFigure() {
  const box = { fill: '#ffffff', stroke: '#b2b5b7', strokeWidth: 1.4, rx: 10 }
  const hub = { fill: '#e6f6f3', stroke: '#168376', strokeWidth: 1.6, rx: 10 }
  const label = { fontFamily: "'Source Sans 3', sans-serif", fontSize: 15, fontWeight: 700, fill: '#231f20', textAnchor: 'middle' }
  const sub = { fontFamily: "'Source Sans 3', sans-serif", fontSize: 11.5, fill: '#747577', textAnchor: 'middle' }
  const flow = { fontFamily: "'Source Sans 3', sans-serif", fontSize: 12, fontWeight: 600, fill: '#168376', textAnchor: 'middle' }
  const back = { fontFamily: "'Source Sans 3', sans-serif", fontSize: 12, fontWeight: 600, fill: '#c77f14', textAnchor: 'middle' }

  return (
    <svg className="mech-svg" viewBox="0 0 960 400" role="img"
      aria-label="Flow of funds in the Opportunity Capital model">
      <defs>
        <marker id="arrTeal" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
          <path d="M0,0 L8,4.5 L0,9 z" fill="#168376" />
        </marker>
        <marker id="arrOrange" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
          <path d="M0,0 L8,4.5 L0,9 z" fill="#f2a33c" />
        </marker>
        <marker id="arrGray" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
          <path d="M0,0 L8,4.5 L0,9 z" fill="#b2b5b7" />
        </marker>
      </defs>

      {/* forward flow boxes */}
      <rect x="20" y="60" width="160" height="70" {...box} />
      <text x="100" y="90" {...label}>Private investors</text>
      <text x="100" y="108" {...sub}>seeking a return</text>

      <rect x="240" y="60" width="180" height="70" {...hub} />
      <text x="330" y="90" {...label}>Opportunity Capital</text>
      <text x="330" y="108" {...sub}>allocates to proven programs</text>

      <rect x="480" y="60" width="180" height="70" {...box} />
      <text x="570" y="90" {...label}>Training providers</text>
      <text x="570" y="108" {...sub}>train workers at no cost to them</text>

      <rect x="720" y="60" width="180" height="70" {...box} />
      <text x="810" y="90" {...label}>Workers</text>
      <text x="810" y="108" {...sub}>earn more every year</text>

      {/* forward arrows */}
      <line x1="180" y1="95" x2="232" y2="95" stroke="#168376" strokeWidth="2" markerEnd="url(#arrTeal)" />
      <text x="206" y="83" {...flow}>invest</text>
      <line x1="420" y1="95" x2="472" y2="95" stroke="#168376" strokeWidth="2" markerEnd="url(#arrTeal)" />
      <text x="446" y="83" {...flow}>fund</text>
      <line x1="660" y1="95" x2="712" y2="95" stroke="#168376" strokeWidth="2" markerEnd="url(#arrTeal)" />
      <text x="686" y="83" {...flow}>train</text>

      {/* evaluator box */}
      <rect x="560" y="185" width="200" height="66" {...box} strokeDasharray="5 4" />
      <text x="660" y="211" {...label}>Evaluator</text>
      <text x="660" y="229" {...sub}>U.S. Census Bureau</text>
      <line x1="560" y1="218" x2="472" y2="272" stroke="#b2b5b7" strokeWidth="1.6"
        strokeDasharray="4 4" markerEnd="url(#arrGray)" />
      <text x="330" y="205" {...sub} textAnchor="start" fontStyle="italic">
        publicly reports gains in workers&apos; earnings
      </text>
      <text x="330" y="221" {...sub} textAnchor="start" fontStyle="italic">
        and tax revenue using the matching method
      </text>

      {/* government box */}
      <rect x="280" y="280" width="240" height="76" {...box} />
      <text x="400" y="308" {...label}>Government</text>
      <text x="400" y="326" {...sub}>U.S. Treasury or state government</text>
      <text x="400" y="342" {...sub}>collects incremental income and sales taxes</text>

      {/* return flow: workers -> government -> investors */}
      <path d="M 810 130 L 810 318 L 528 318" fill="none" stroke="#f2a33c" strokeWidth="2" markerEnd="url(#arrOrange)" />
      <text x="822" y="222" {...back} transform="rotate(90 822 222)">higher taxes paid</text>

      <path d="M 280 318 L 100 318 L 100 138" fill="none" stroke="#f2a33c" strokeWidth="2" markerEnd="url(#arrOrange)" />
      <text x="190" y="288" {...back}>dividend paid from</text>
      <text x="190" y="304" {...back}>new tax revenue</text>
    </svg>
  )
}

export default function Overview({ fading, programs, onNavigate }) {
  const yearUp = programs.evaluated['Year Up']
  // Progress is keyed to page scroll, which only tracks the figure while the
  // hero sits beside the headline near the top. Once the layout stacks, the
  // chart is too far down the page for that to hold, so it just starts drawn —
  // as it does for a visitor who has opted out of motion.
  const roomy = useMediaQuery('(min-width: 900px)')
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const p = useDrawProgress(roomy && !reduced && !!yearUp)

  return (
    <>
      <div className="card hero-card">
        <div className="hero-grid">
          <div>
            <h2>Can private capital fund the American dream?</h2>
            <p className="lead">
              Opportunity Insights wants to measure which of America&apos;s 5,000
              job-training programs actually create economic mobility, and let private
              capital scale the ones that work.
            </p>
          </div>
          {yearUp && <TwinDivergenceHero p={p} program={yearUp} />}
        </div>
      </div>

      <div className="grid2">
        <div className="card">
          <h2>
            The fading American dream
            <span className="badge">real data</span>
          </h2>
          <p className="sub">
            Percent of children earning more than their parents, by year of birth. From a
            near-guarantee for the 1940 cohort (92%) to a coin flip for those born in the
            mid-1980s (50%). Chetty et al. (Science 2017), official data.
          </p>
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={fading.series} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eceff0" />
              <XAxis dataKey="cohort" type="number" domain={[1940, 1984]}
                ticks={[1940, 1950, 1960, 1970, 1980]} tick={{ fontSize: 12 }} />
              <YAxis domain={[40, 100]} tickFormatter={(v) => `${v}%`} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => `${v}%`} labelFormatter={(l) => `Born ${l}`} />
              <Line dataKey="absMobility" name="Earn more than parents" stroke="#29b6a4"
                strokeWidth={2.4} dot={{ r: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2>Why it matters for every stakeholder</h2>
          <div className="stat-row">
            <div className="stat">
              <div className="v" style={{ color: 'var(--orange)' }}>$10M</div>
              <div className="l">upfront investment by private investors</div>
            </div>
            <div className="stat-arrow">→</div>
            <div className="stat">
              <div className="v" style={{ color: 'var(--teal-dark)' }}>$200M</div>
              <div className="l">gain in worker earnings over 20 years</div>
            </div>
          </div>
          <div className="benefit-grid">
            {BENEFITS.map(([who, what]) => (
              <div key={who} className="benefit">
                <div className="w">{who}</div>
                <div className="h">{what}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h2>The Opportunity Capital mechanism</h2>
        <p className="sub">
          Teal arrows show the upfront investment flowing into training and orange arrows
          show how it comes back. An independent evaluator makes the loop credible.
        </p>
        <MechanismFigure />
      </div>

      <div className="section-cards">
        {SECTIONS.map((s) => (
          <button key={s.id} className="section-card" onClick={() => onNavigate(s.id)}>
            <span className="num">{s.num}</span>
            <div className="t">{s.title}</div>
            <div className="d">{s.desc}</div>
            <div className="go">Open →</div>
          </button>
        ))}
      </div>
    </>
  )
}
