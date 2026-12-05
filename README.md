# Opportunity Capital

**Can private capital fund the American dream?** An interactive explorer of how the
impact of workforce-training programs can be measured with *digital-twins matching*,
and how the most effective programs could be financed by paying investors out of the
extra tax revenue their graduates generate.

**Live dashboard: [opportunity.mikafacchini.com](https://opportunity.mikafacchini.com)**

[![The Digital Twin Lab: a program participant is matched to three non-participants with the same age, sex, race, state and prior earnings. After the program year, the participant's earnings pull away from the twins' average, and the gap is the program's estimated effect.](docs/twin-lab.png)](https://opportunity.mikafacchini.com)

*The Digital Twin Lab. One participant is matched to three "digital twins" with the same
age, sex, race, state and prior earnings. After the program year, the participant's
earnings pull away from the twins' average, and that gap estimates what the program
added.*

> This is an independent student project. It is a companion to Opportunity Insights'
> *Opportunity Markets* research and is **not affiliated with or endorsed by
> Opportunity Insights**.

## Background

America has about 5,000 job-training programs, but almost none of them are evaluated
rigorously, so nobody knows which ones actually raise earnings. Opportunity Insights
proposes a way out in two steps:

1. **Measure.** Compare each participant with *digital twins*, non-participants who
   look the same before the program (same sex, race, state and earnings ventile in the
   three years before, nearest in age). The earnings gap after the program is the
   program's value added. In the Year Up validation, this matching reproduced the result
   of a randomized trial.
2. **Finance.** Higher earnings mean higher income and sales taxes. If part of that
   incremental tax revenue is paid back to whoever funded the training, private
   investors ("Opportunity Capital") can scale the programs that work, and earn a
   return.

This project rebuilds that model end to end so each step can be inspected and
played with.

## What's inside

| Tab | What you can do |
|---|---|
| **Overview** | The motivation in one page: the real *Fading American Dream* series (share of children out-earning their parents, by birth cohort), the stakeholders, and the Opportunity Capital mechanism. |
| **Program Explorer** | Compare the four programs with public evaluations (Year Up, Per Scholas, Project QUEST, Western Governors University): earnings trajectories against matched digital twins, value added with confidence bands, and the wider landscape of real programs from the Workforce Almanac. |
| **Digital Twin Lab** | Run the matching method on a synthetic population with a known true effect. Pick a participant and see their twins, check that matching recovers the truth, and see how it breaks when there is unobserved confounding. |
| **Returns Calculator** | The financing arithmetic: investment, earnings gain, incremental taxes, investor dividend. Presets for the federal, Missouri, philanthropy-braiding and WGU + Pell scenarios, with IRR, NPV and payback updating live. |
| **Methods & About** | What is real and what is simulated, how the simulation works, calculator conventions, and sources. |

## What is real and what is simulated

- **Real:** the Fading American Dream data (Chetty et al., *Science* 2017, Online Data
  Table 1, included in [`pipeline/data/`](pipeline/data)), all program names (Workforce
  Almanac), the headline impact figures for the four evaluated programs (published RCTs
  and figures cited publicly by Opportunity Insights), and the calculator inputs (taken
  from the footnotes of the Opportunity Capital presentation).
- **Simulated:** every individual earnings trajectory. Program-level earnings data lives
  in restricted tax records, so the pipeline simulates a labor market of 40,000 workers
  calibrated to the published magnitudes (for Year Up roughly a −$4k dip during the
  program year and a +$9k/yr sustained gain) and runs the actual matching algorithm on
  it. Because the true effect is known by construction, the dashboard can show where
  matching works and where it fails. Simulated charts are labeled as such.

## How it's built

```
pipeline/            Python + NumPy, deterministic (seeded)
  simulate.py        synthetic population, digital-twins matching, simulated RCT
                     benchmark, confounding experiments
  programs.py        program directory and published impact figures
  returns.py         investor-return presets and IRR checks
  fading.py          converts the real Fading American Dream table to JSON
  run_all.py         regenerates everything  →  web/public/data/*.json

web/                 React + Vite + Recharts single-page app
  src/tabs/          one component per dashboard tab
  src/lib/finance.js IRR and NPV used by the live calculator
```

The pipeline writes static JSON files that the frontend loads at runtime, so the site
is pure static hosting with no backend.

## Run it locally

Requirements: Python 3.10+ and Node.js 18+.

```bash
# 1. Regenerate the data (optional, the JSON files are committed)
cd pipeline
pip install -r requirements.txt
python run_all.py

# 2. Start the dashboard
cd ../web
npm install
npm run dev
```

To deploy on Vercel, set the project's root directory to `web/`; Vite is detected
automatically and no Python step is needed at build time.

## Sources

- R. Chetty, "Opportunity Markets: A New Model for Investing in Workforce Development
  and Economic Mobility," Opportunity Capital presentation, December 2025; Harvard EC50
  lecture materials.
- Chetty, Fogel, Katz, Noray, Porter, Reisinger (2025): the Year Up digital-twins
  validation using the PACE randomized trial linked to tax records.
- Chetty, Grusky, Hell, Hendren, Manduca, Narang (2017), "The Fading American Dream:
  Trends in Absolute Income Mobility Since 1940," *Science*.
- Fein & Hamadyk (PACE / Year Up RCT); Hendra et al. (2016, WorkAdvance); Roder &
  Elliott (2021, Project QUEST).
- Workforce Almanac, Harvard Project on Workforce.
- Public data: [opportunityinsights.org/data](https://opportunityinsights.org/data/).

Provider logos belong to their respective organizations and are shown only to identify
the programs discussed.

## License

The code is released under the [MIT License](LICENSE). This does not cover third-party
material in the repository: the Fading American Dream data table, the provider logos and
the author photo remain the property of their respective owners.

## About

Built by **Mika Facchini**, Computer Science & Business Administration student at
Munich University of Applied Sciences and Spring 2026 visiting student at Harvard,
where the EC50 course introduced this research agenda. Contact:
[mika@facchini.de](mailto:mika@facchini.de).
