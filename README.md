# Opportunity Capital Explorer

An interactive dashboard on **measuring and financing the impact of workforce-training
programs**, built as an independent companion to Opportunity Insights' *Opportunity
Markets* initiative (digital-twins matching + recycling incremental tax revenue to
investors). Not affiliated with or endorsed by Opportunity Insights.

## What it shows

| Tab | Content |
|---|---|
| **Program Explorer** | Compare evaluated programs (Year Up, Per Scholas, Project QUEST, WGU): earnings trajectories vs. matched digital twins, value-added, vintage and site-level effects — plus the wider landscape of real programs from the Workforce Almanac. |
| **Digital Twin Lab** | The matching method, run for real on a simulated population with known ground truth: pick a participant, see their twins; see when matching recovers the truth and how unobserved confounding biases it. |
| **Returns Calculator** | The Opportunity Capital financing arithmetic: investment → earnings gain → incremental taxes → investor dividend. Presets for the federal, Missouri, philanthropy-braiding, and WGU+Pell scenarios; live IRR/NPV/payback. |
| **Methods & About** | What is real vs. simulated, simulation design, sources. |

## Data honesty

Program names are real (Workforce Almanac). Headline impact figures come from published
RCTs and publicly cited Opportunity Insights results. **All individual-level earnings
trajectories are simulated** — the real data lives in restricted tax records — and are
calibrated to the published magnitudes and labeled as such throughout.

## Architecture

```
pipeline/   Python (NumPy): synthetic population, nearest-neighbor twin matching,
            confounding experiments, IRR presets  →  web/public/data/*.json
web/        React + Vite + Recharts single-page dashboard
```

## Reproduce

```bash
# 1. Regenerate all data (deterministic, seeded)
cd pipeline && pip install -r requirements.txt && python run_all.py

# 2. Run the dashboard
cd ../web && npm install && npm run dev
```

## Deploy

Deployed on Vercel: set **Root Directory** to `web/` (framework preset: Vite).
Data JSONs are committed, so no Python step is needed at build time.
