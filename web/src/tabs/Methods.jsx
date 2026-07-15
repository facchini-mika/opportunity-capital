export default function Methods() {
  return (
    <div className="methods">
      <div className="card">
        <h2>About</h2>
        <div className="about-row">
          <img className="about-photo" src="/mika.jpg" alt="Mika Facchini"
            onError={(e) => { e.currentTarget.style.display = 'none' }} />
          <div>
            <p style={{ marginTop: 0 }}>
              Built by <b>Mika Facchini</b>, Computer Science &amp; Business Administration
              student (Munich University of Applied Sciences) and Spring 2026
              visiting student at Harvard, where EC50 introduced me to this research
              agenda. I built this dashboard to understand the Opportunity Markets model
              end-to-end by simulating the matching method. I am interested in the
              intersection of data science, social good and finance and have already
              submitted my job application to Opportunity Insights.
            </p>
            <p>
              Python (NumPy) pipeline + React frontend; fully reproducible.
            </p>
            <p style={{ marginBottom: 0 }}>
              <a href="mailto:mika@facchini.de">mika@facchini.de</a>
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>What this is</h2>
        <p style={{ marginBottom: 0 }}>
          An independent, interactive companion to <b>Opportunity Insights’ Opportunity
          Markets</b> initiative, a proposed model for measuring the causal impact of
          workforce-training programs with <i>digital-twins matching</i> and financing the
          most effective ones by recycling incremental tax revenue to private investors
          (“Opportunity Capital”). This dashboard is a personal project and is{' '}
          <b>not affiliated with or endorsed by Opportunity Insights</b>.
        </p>
      </div>

      <div className="grid2">
        <div className="card">
          <h2>What is real, what is simulated</h2>
          <ul style={{ marginBottom: 0 }}>
            <li>
              <b>Real</b> are the Fading American Dream series on the Overview tab (official
              Online Data Table 1 of Chetty et al., Science 2017), all program names
              (Workforce Almanac, via Harvard EC50 course materials), the headline figures
              for Year Up, Per Scholas, Project QUEST, and WGU (published RCTs and figures
              cited publicly by Opportunity Insights), the provider logos as shown in the
              Opportunity Capital presentation, and the calculator inputs, which come from
              the presentation's slide footnotes.
            </li>
            <li>
              <b>Simulated</b> is every earnings trajectory shown. Individual-level program
              data lives in restricted tax records and is not public, so this dashboard
              simulates a synthetic labor market <i>calibrated to the published magnitudes</i>{' '}
              (for Year Up roughly a −$4k program-year dip and a +$9k/yr sustained gain) and
              runs the actual matching algorithm on it. Charts are labeled accordingly.
            </li>
          </ul>
        </div>

        <div className="card">
          <h2>How the simulation works</h2>
          <p style={{ marginBottom: 0 }}>
            A population of 40,000 synthetic workers is drawn with age, sex, race, state,
            latent ability, and individual earnings growth (<code>pipeline/simulate.py</code>).
            Programs enroll lower-earning workers; a known treatment effect is added to
            participants’ earnings. Digital twins are then matched exactly as the
            presentation describes, i.e. non-participants with the same sex, race, state, and
            earnings ventile in the 3 years before the program, nearest on age. For Year Up,
            a randomized trial is simulated as well (applicants drawn through the same
            enrollment process, then randomized), so the dashboard can compare matching
            estimates against an experimental benchmark just as the original validation
            does. Because the true effect is known by construction, the dashboard can show
            that matching recovers it, and the estimates carry their uncertainty. The
            shaded band on the value-added chart is a 95% confidence interval sized for a
            realistic single-program evaluation cohort (about 150 participants) rather than
            the full pooled population, whose precision would collapse the band to a
            hairline. The band in the
            Twin Lab is a 95% confidence interval for the twin-average estimate of a
            participant&apos;s counterfactual earnings. The remaining simulation errors of the
            recovered program estimates sit inside their confidence intervals and are not
            statistically significant.
          </p>
        </div>
      </div>

      <div className="grid2">
        <div className="card">
          <h2>Calculator conventions</h2>
          <p style={{ marginBottom: 0 }}>
            The calculator uses standard end-of-year cash flows. The investor pays the
            non-braided share of program cost at t=0 and receives (earnings gain × effective
            tax rate) annually over the horizon, optionally escalating with inflation.
            Effective tax rates and dollar inputs come from the presentation's slide
            footnotes, namely 17% federal, (4.7% + 1%) income + (8.41% × 0.5) sales = 9.9%
            for Missouri with St. Louis, and (4.55%) + (6.1% × 0.5) = 7.6% for Utah. IRR is
            solved by bisection; NPV uses a 3% discount rate. The slides report nominal
            returns over 20 years of payout with a 2.5% inflation rate; exact payout timing
            is unpublished, so computed and cited IRRs differ by up to about a point.
          </p>
        </div>

        <div className="card">
          <h2>Sources</h2>
          <ul>
            <li>R. Chetty, “Opportunity Markets: A New Model for Investing in Workforce Development and Economic Mobility,” Opportunity Capital presentation, December 2025; Harvard EC50 lecture materials.</li>
            <li>Chetty, Fogel, Katz, Noray, Porter, Reisinger (2025), the Year Up digital-twins validation with the PACE randomized trial linked to tax records.</li>
            <li>Chetty, Grusky, Hell, Hendren, Manduca, Narang (Science 2017), The Fading American Dream (real data, Online Data Table 1).</li>
            <li>Fein &amp; Hamadyk (PACE/Year Up RCT); Hendra et al. (2016, WorkAdvance); Roder &amp; Elliott (2021, Project QUEST).</li>
            <li>Workforce Almanac, Harvard Project on Workforce (program directory).</li>
            <li>Public data: <a href="https://opportunityinsights.org/data/" target="_blank" rel="noreferrer">opportunityinsights.org/data</a>.</li>
          </ul>
          <p style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: 0 }}>
            Provider logos remain the property of their respective organizations and are
            shown, as in the original presentation, to identify the programs discussed.
          </p>
        </div>
      </div>
    </div>
  )
}
