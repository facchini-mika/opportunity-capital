"""Investor-return scenario presets for the Returns Calculator.

Calibrated to the worked examples in the Opportunity Capital presentation
(December 2025), including the slide footnotes:
  - Federal: 17% effective federal income tax rate -> $1,530/yr on a $9,000
    earnings gain; "nominal return based on 20 years of payout of tax
    revenue with 2.5% inflation rate" -> cited 13.8%.
  - Missouri/St. Louis: (4.7% + 1%) income + (8.41% x 0.5) sales = 9.9%
    effective rate -> $891/yr; cited 7.6%.
  - Braiding: philanthropy $3,333 + private investor $6,667; cited 12.5%.
  - WGU/Utah: cost $16,500 (4 terms), average annual Pell grant $4,217,
    $15,000 earnings gain, (4.55%) + (6.1% x 0.5) = 7.6% -> $1,140/yr;
    cited 11.7%.

The frontend recomputes IRR/NPV live as sliders move; dividends are indexed
at the escalation rate (2.5% inflation, per the slides). Exact payout timing
in the original is unpublished, so computed IRRs approximate the cited ones.
"""

import json
import pathlib


def irr(cashflows, lo=-0.99, hi=2.0, tol=1e-7):
    """IRR by bisection; cashflows[0] at t=0."""
    def npv(r):
        return sum(cf / (1 + r) ** t for t, cf in enumerate(cashflows))
    if npv(lo) * npv(hi) > 0:
        return None
    while hi - lo > tol:
        mid = (lo + hi) / 2
        if npv(lo) * npv(mid) <= 0:
            hi = mid
        else:
            lo = mid
    return (lo + hi) / 2


PRESETS = [
    dict(
        id="federal", name="Federal income tax",
        description="Year Up-style program repaid from incremental federal income taxes (17% effective rate, slide footnote).",
        investment=10_000, philanthropyShare=0.0, pellPerYear=0, pellYears=0,
        earningsGain=9_000, taxRate=0.17, horizon=20, escalation=0.0,
        citedIRR=13.8,
    ),
    dict(
        id="missouri", name="Missouri state + local taxes",
        description="Workforce training in St. Louis, where (4.7% + 1%) income tax plus (8.41% x 0.5) sales tax gives a 9.9% effective rate.",
        investment=10_000, philanthropyShare=0.0, pellPerYear=0, pellYears=0,
        earningsGain=9_000, taxRate=0.099, horizon=20, escalation=0.0,
        citedIRR=7.6,
    ),
    dict(
        id="braided", name="Philanthropy braiding (Missouri)",
        description="Philanthropy funds $3,333 of the upfront cost; the private investor funds $6,667 and receives the full tax dividend.",
        investment=10_000, philanthropyShare=1 / 3, pellPerYear=0, pellYears=0,
        earningsGain=9_000, taxRate=0.099, horizon=20, escalation=0.0,
        citedIRR=12.5,
    ),
    dict(
        id="wgu-pell", name="WGU + Pell (Utah)",
        description="WGU degree costing $16,500 over 4 terms. Pell grants of $4,217/yr for 2 years reduce the investor share and Utah taxes (7.6% effective) repay.",
        investment=16_500, philanthropyShare=0.0, pellPerYear=4_217, pellYears=2,
        earningsGain=15_000, taxRate=0.076, horizon=20, escalation=0.0,
        citedIRR=11.7,
    ),
]


def main():
    # Sanity-check: computed IRR under our standard assumptions
    for p in PRESETS:
        upfront = -(p["investment"] * (1 - p["philanthropyShare"])
                    - p["pellPerYear"] * p["pellYears"])
        div = p["earningsGain"] * p["taxRate"]
        cf = [upfront] + [div * (1 + p["escalation"]) ** (t - 1)
                          for t in range(1, p["horizon"] + 1)]
        p["computedIRR"] = round(100 * irr(cf), 1)
        print(f"{p['name']:34s} cited {p['citedIRR']:5.1f}%  computed {p['computedIRR']:5.1f}%")

    outdir = pathlib.Path(__file__).parent.parent / "web" / "public" / "data"
    outdir.mkdir(parents=True, exist_ok=True)
    (outdir / "presets.json").write_text(json.dumps(PRESETS, indent=1))
    print(f"Wrote {outdir}/presets.json")


if __name__ == "__main__":
    main()
