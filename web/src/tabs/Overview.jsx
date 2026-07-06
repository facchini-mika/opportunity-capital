const SECTIONS = [
  {
    id: 'programs',
    num: '1',
    title: 'Program Explorer',
    desc: 'Compare evaluated workforce-training programs: earnings trajectories against matched digital twins, value added, and how effectiveness varies by year and site.',
  },
  {
    id: 'twins',
    num: '2',
    title: 'Digital Twin Lab',
    desc: 'The measurement method, run for real on a simulated population: build a control group without a randomized trial and see when matching recovers the truth.',
  },
  {
    id: 'returns',
    num: '3',
    title: 'Returns Calculator',
    desc: 'The financing arithmetic: how incremental tax revenue turns a training investment into an asset with a dividend stream. Presets from the talk, live IRR.',
  },
  {
    id: 'methods',
    num: '4',
    title: 'Methods & About',
    desc: 'What is real, what is simulated, how the simulation works, and the sources behind every number.',
  },
]

function MechanismFigure() {
  const box = { fill: '#ffffff', stroke: '#b2b5b7', strokeWidth: 1.4, rx: 10 }
  const hub = { fill: '#e6f6f3', stroke: '#168376', strokeWidth: 1.6, rx: 10 }
  const label = { fontFamily: "'Source Sans 3', sans-serif", fontSize: 15, fontWeight: 700, fill: '#231f20', textAnchor: 'middle' }
  const sub = { fontFamily: "'Source Sans 3', sans-serif", fontSize: 11.5, fill: '#747577', textAnchor: 'middle' }
  const flow = { fontFamily: "'Source Sans 3', sans-serif", fontSize: 12, fontWeight: 600, fill: '#168376', textAnchor: 'middle' }
  const back = { fontFamily: "'Source Sans 3', sans-serif", fontSize: 12, fontWeight: 600, fill: '#c77f14', textAnchor: 'middle' }

  return (
    <svg className="mech-svg" viewBox="0 0 960 330" role="img"
      aria-label="Flow of funds in the Opportunity Capital model">
      <defs>
        <marker id="arrTeal" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
          <path d="M0,0 L8,4.5 L0,9 z" fill="#168376" />
        </marker>
        <marker id="arrOrange" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
          <path d="M0,0 L8,4.5 L0,9 z" fill="#f2a33c" />
        </marker>
      </defs>

      {/* forward flow boxes */}
      <rect x="20" y="70" width="160" height="70" {...box} />
      <text x="100" y="100" {...label}>Private investors</text>
      <text x="100" y="118" {...sub}>seeking a return</text>

      <rect x="240" y="70" width="180" height="70" {...hub} />
      <text x="330" y="100" {...label}>Opportunity Capital</text>
      <text x="330" y="118" {...sub}>allocates to proven programs</text>

      <rect x="480" y="70" width="180" height="70" {...box} />
      <text x="570" y="100" {...label}>Training providers</text>
      <text x="570" y="118" {...sub}>train workers at no cost to them</text>

      <rect x="720" y="70" width="180" height="70" {...box} />
      <text x="810" y="100" {...label}>Workers</text>
      <text x="810" y="118" {...sub}>earn more every year</text>

      {/* forward arrows */}
      <line x1="180" y1="105" x2="232" y2="105" stroke="#168376" strokeWidth="2" markerEnd="url(#arrTeal)" />
      <text x="206" y="93" {...flow}>invest</text>
      <line x1="420" y1="105" x2="472" y2="105" stroke="#168376" strokeWidth="2" markerEnd="url(#arrTeal)" />
      <text x="446" y="93" {...flow}>fund</text>
      <line x1="660" y1="105" x2="712" y2="105" stroke="#168376" strokeWidth="2" markerEnd="url(#arrTeal)" />
      <text x="686" y="93" {...flow}>train</text>

      {/* government box */}
      <rect x="400" y="230" width="240" height="70" {...box} />
      <text x="520" y="260" {...label}>Federal / state government</text>
      <text x="520" y="278" {...sub}>collects incremental income and sales taxes</text>

      {/* return flow: workers -> government -> investors */}
      <path d="M 810 140 L 810 265 L 648 265" fill="none" stroke="#f2a33c" strokeWidth="2" markerEnd="url(#arrOrange)" />
      <text x="822" y="200" {...back} transform="rotate(90 822 200)">higher taxes paid</text>

      <path d="M 400 265 L 100 265 L 100 148" fill="none" stroke="#f2a33c" strokeWidth="2" markerEnd="url(#arrOrange)" />
      <text x="254" y="253" {...back}>dividend: share of new tax revenue</text>

      {/* measurement note */}
      <text x="520" y="322" {...sub}>
        Impact and incremental revenue are measured with digital-twins matching on anonymized tax records.
      </text>
    </svg>
  )
}

export default function Overview({ onNavigate }) {
  return (
    <>
      <div className="card hero-card">
        <h2>Can private capital fund the American dream?</h2>
        <p className="lead">
          Roughly 5,000 job-training programs operate in the United States, yet almost none
          of them are rigorously evaluated, and even the best ones struggle to find money to
          grow. Opportunity Insights proposes a two-part answer. First, measure every
          program's causal impact on earnings cheaply, using <b>digital-twins matching</b> on
          anonymized tax records instead of multi-million-dollar randomized trials. Second,
          let private investors fund the programs that work and repay them out of the{' '}
          <b>incremental tax revenue</b> that higher earnings automatically generate. This
          dashboard lets you explore both ideas interactively.
        </p>
      </div>

      <div className="card">
        <h2>The Opportunity Capital mechanism</h2>
        <p className="sub">
          Follow the money: teal arrows show the upfront investment flowing into training,
          orange arrows show how it comes back.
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
