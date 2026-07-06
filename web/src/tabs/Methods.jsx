export default function Methods() {
  return (
    <div className="methods">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>What this is</h2>
        <p>
          An independent, interactive companion to <b>Opportunity Insights’ Opportunity
          Markets</b> initiative: a proposed model for measuring the causal impact of
          workforce-training programs with <i>digital-twins matching</i> and financing the
          most effective ones by recycling incremental tax revenue to private investors
          (“Opportunity Capital”). This dashboard is a personal project and is{' '}
          <b>not affiliated with or endorsed by Opportunity Insights</b>.
        </p>

        <h2>What is real, what is simulated</h2>
        <ul>
          <li>
            <b>Real:</b> all program names (Workforce Almanac, via Harvard EC50 course
            materials); headline figures for Year Up, Per Scholas, Project QUEST, and WGU
            (published RCTs and figures cited publicly by Opportunity Insights); the
            preset IRRs and the financing arithmetic of the calculator scenarios.
          </li>
          <li>
            <b>Simulated:</b> every earnings trajectory shown. Individual-level program
            data lives in restricted tax records and is not public, so this dashboard
            simulates a synthetic labor market <i>calibrated to the published magnitudes</i>{' '}
            (e.g. Year Up: ≈ −$4k program-year dip, ≈ +$9k/yr sustained gain) and runs the
            actual matching algorithm on it. Charts are labeled accordingly.
          </li>
        </ul>

        <h2>How the simulation works</h2>
        <p>
          A population of 40,000 synthetic workers is drawn with age, sex, race, city,
          latent ability, and individual earnings growth (<code>pipeline/simulate.py</code>).
          Programs enroll lower-earning workers; a known treatment effect is added to
          participants’ earnings. Digital twins are then found by nearest-neighbor
          matching — exact on sex, race, and city, nearest on age and prior 3-year
          earnings — mirroring the variables Opportunity Insights describes. Because the
          true effect is known by construction, the Digital Twin Lab can show both that
          matching recovers it under selection-on-observables and how estimates become
          biased once unobserved confounding is switched on.
        </p>

        <h2>Calculator conventions</h2>
        <p>
          Standard end-of-year cash flows: the investor pays the non-braided share of
          program cost at t=0 and receives (earnings gain × effective tax rate) annually
          over the horizon. IRR is solved by bisection; NPV uses a 3% discount rate.
          Cited IRRs from the talk are shown for reference — exact underlying assumptions
          (payment timing, ramp-up, decay) are unpublished, so computed and cited values
          differ slightly.
        </p>

        <h2>Sources</h2>
        <ul>
          <li>R. Chetty, “Opportunity Markets” presentation (2026); Harvard EC50 lecture materials.</li>
          <li>Chetty, Katz, Noray, Porter, Reisinger (2025) — Year Up / digital-twins validation.</li>
          <li>Fein &amp; Hamadyk (PACE/Year Up RCT); Hendra et al. (2016, WorkAdvance); Roder &amp; Elliott (2021, Project QUEST).</li>
          <li>Workforce Almanac, Harvard Project on Workforce — program directory.</li>
          <li>Public data: <a href="https://opportunityinsights.org/data/" target="_blank" rel="noreferrer">opportunityinsights.org/data</a>.</li>
        </ul>

        <h2>About</h2>
        <p>
          Built by <b>Mika Facchini</b> — Computer Science &amp; Business Administration
          student (Munich University of Applied Sciences, class rank 1/82) and Spring 2026
          visiting student at Harvard, where EC50 (<i>Big Data for Economic and Social
          Problems</i>) introduced me to this research agenda. I built this dashboard to
          understand the Opportunity Markets model end-to-end: simulating the matching
          method, stress-testing when it breaks, and working through the financing
          arithmetic. Python (NumPy) pipeline + React frontend; fully reproducible.
        </p>
        <p>
          <a href="mailto:mika@facchini.de">mika@facchini.de</a> ·{' '}
          <a href="https://github.com/facchini-mika/opportunity-capital-explorer" target="_blank" rel="noreferrer">GitHub repository</a>
        </p>
      </div>
    </div>
  )
}
