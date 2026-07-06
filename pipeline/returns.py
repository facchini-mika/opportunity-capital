"""Investor-return scenario presets for the Returns Calculator.

Scenarios mirror the illustrations in the Opportunity Markets talk:
federal income-tax base (Year Up-like), Missouri state income+sales tax,
philanthropy braiding, and WGU with Pell braiding. The frontend recomputes
IRR/NPV live as the user moves sliders; these presets seed the sliders and
record the rates of return cited in the talk for reference.

Note: cited IRRs depend on unpublished assumptions (payment timing, ramp-up,
horizon); our standard end-of-year IRR approximates but need not exactly
reproduce them. The Methods tab says so explicitly.
"""

import json
import pathlib


def irr(cashflows, lo=-0.99, hi=1.0, tol=1e-7):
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
        description="Year Up-style program financed by recycling incremental federal income taxes.",
        investment=10_000, philanthropyShare=0.0, pellPerYear=0, pellYears=0,
        earningsGain=9_000, taxRate=0.167, horizon=20, citedIRR=13.8,
    ),
    dict(
        id="missouri", name="Missouri state + sales tax",
        description="Same program, financed from Missouri state income tax plus sales tax on ~half of marginal earnings.",
        investment=10_000, philanthropyShare=0.0, pellPerYear=0, pellYears=0,
        earningsGain=9_000, taxRate=0.10, horizon=20, citedIRR=7.6,
    ),
    dict(
        id="braided", name="Philanthropy braiding",
        description="Philanthropy funds 1/3 upfront; private investor funds 2/3 and receives the full tax dividend.",
        investment=10_000, philanthropyShare=1 / 3, pellPerYear=0, pellYears=0,
        earningsGain=9_000, taxRate=0.10, horizon=20, citedIRR=12.5,
    ),
    dict(
        id="wgu-pell", name="WGU + Pell (Utah)",
        description="WGU degree: Pell grants cover ~$8k over two years, investor covers the rest; Utah state taxes repay.",
        investment=16_500, philanthropyShare=0.0, pellPerYear=4_000, pellYears=2,
        earningsGain=15_000, taxRate=0.067, horizon=20, citedIRR=11.7,
    ),
]


def main():
    # Sanity-check: computed IRR under our standard assumptions
    for p in PRESETS:
        # Simplification: treat all Pell as reducing upfront cost
        upfront = -(p["investment"] * (1 - p["philanthropyShare"])
                    - p["pellPerYear"] * p["pellYears"])
        div = p["earningsGain"] * p["taxRate"]
        cf = [upfront] + [div] * p["horizon"]
        p["computedIRR"] = round(100 * irr(cf), 1)
        print(f"{p['name']:28s} cited {p['citedIRR']:5.1f}%  computed {p['computedIRR']:5.1f}%")

    outdir = pathlib.Path(__file__).parent.parent / "web" / "public" / "data"
    outdir.mkdir(parents=True, exist_ok=True)
    (outdir / "presets.json").write_text(json.dumps(PRESETS, indent=1))
    print(f"Wrote {outdir}/presets.json")


if __name__ == "__main__":
    main()
