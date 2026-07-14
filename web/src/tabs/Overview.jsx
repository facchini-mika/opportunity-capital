import { useEffect, useState } from 'react'
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts'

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

function useScrollProgress(maxRange = 380) {
  const [p, setP] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      // Finish within the first ~third of whatever scroll room the page has,
      // so the animation completes early on any screen size.
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      const range = Math.max(120, Math.min(maxRange, scrollable * 0.35))
      setP(Math.max(0, Math.min(1, window.scrollY / range)))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [maxRange])
  return p
}

// Staircase of building blocks (a nod to the presentation's title slide).
// Blocks assemble and the arrow climbs as the visitor scrolls.
function StaircaseHero() {
  const p = useScrollProgress()

  const cols = [1, 2, 3, 4]
  const blockW = 96
  const blockH = 52
  const gap = 7
  const baseY = 310
  const blocks = []
  cols.forEach((height, c) => {
    for (let b = 0; b < height; b++) {
      blocks.push({ x: 24 + c * (blockW + 14), y: baseY - (b + 1) * (blockH + gap) + gap, c, b, top: b === height - 1 })
    }
  })
  const revealed = 2 + Math.floor(p * (blocks.length - 2 + 0.999))

  const labels = [
    { x: 75, y: 218, at: 0.15, lines: ['$10,000', 'invested per participant'], color: '#c77f14' },
    { x: 255, y: 100, at: 0.5, lines: ['+$9,000', 'higher earnings every year'], color: '#168376' },
    { x: 420, y: 30, at: 0.9, lines: ['13.8%', 'return to investors'], color: '#168376' },
  ]

  return (
    <svg className="mech-svg" viewBox="0 0 500 330" role="img"
      aria-label="Blocks assembling into a staircase of upward mobility as you scroll">
      {blocks.map((bl, i) => (
        <g key={i} style={{ opacity: i < revealed ? 1 : 0, transition: 'opacity 0.4s' }}>
          <rect x={bl.x} y={bl.y} width={blockW} height={blockH} rx="7"
            fill="#eef4f3" stroke="#b2b5b7" strokeWidth="1.3" />
          {bl.top && (
            <text x={bl.x + blockW / 2} y={bl.y + blockH / 2 + 8} textAnchor="middle"
              fontSize="24" fontWeight="700" fill="#29b6a4"
              fontFamily="'Source Sans 3', sans-serif">↗</text>
          )}
        </g>
      ))}

      <path d="M 30 288 C 170 283, 310 235, 464 70" fill="none" stroke="#168376"
        strokeWidth="2.6" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - p}
        style={{ opacity: p > 0.04 ? 1 : 0, transition: 'stroke-dashoffset 0.15s linear, opacity 0.3s' }} />
      <path d="M 470 63 L 457 71 L 466 82 z" fill="#168376"
        style={{ opacity: p > 0.97 ? 1 : 0, transition: 'opacity 0.3s' }} />

      {labels.map((l) => (
        <g key={l.at} style={{ opacity: p >= l.at ? 1 : 0, transition: 'opacity 0.4s' }}>
          <text x={l.x} y={l.y} textAnchor="middle" fontSize="19" fontWeight="750"
            fill={l.color} fontFamily="'Source Sans 3', sans-serif">{l.lines[0]}</text>
          <text x={l.x} y={l.y + 17} textAnchor="middle" fontSize="11.5"
            fill="#747577" fontFamily="'Source Sans 3', sans-serif">{l.lines[1]}</text>
        </g>
      ))}

      <text x="250" y="326" textAnchor="middle" fontSize="11" fill="#b2b5b7"
        fontFamily="'Source Sans 3', sans-serif"
        style={{ opacity: p < 0.05 ? 1 : 0, transition: 'opacity 0.4s' }}>
        scroll ↓
      </text>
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
      <text x="190" y="300" {...back}>dividend paid from</text>
      <text x="190" y="316" {...back}>new tax revenue</text>
    </svg>
  )
}

export default function Overview({ fading, onNavigate }) {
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
          <StaircaseHero />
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
