"""Synthetic-population simulation of the digital-twins matching method.

We simulate a labor market with a KNOWN ground-truth treatment effect,
then estimate that effect using matching on the same characteristics the
Opportunity Capital slides describe: "non-participants with same age, sex,
race, state, & earnings ventiles in 3 yrs. before program" (Chetty, Fogel,
Katz, Noray, Porter, Reisinger 2025). Because the truth is known by
construction, the dashboard can show when matching recovers it, and when
unobserved confounding breaks it.

All output is illustrative simulated data, calibrated to magnitudes cited
publicly (e.g., Year Up: ~$9k/yr earnings gain, ~-$4k program-year dip).
"""

import json
import numpy as np

RNG = np.random.default_rng(50)  # EC50 :)

SEXES = ["Female", "Male"]
RACES = ["Black", "Hispanic", "White", "Asian", "Other"]
STATES = ["Massachusetts", "New York", "Georgia", "Illinois", "Texas"]
N_VENTILES = 20

N_POP = 40_000
N_PARTICIPANTS = 700
N_EVAL = 150       # realistic single-program evaluation cohort (for the CI band)
K_TWINS = 3
PRE_YEARS = 4   # years of pre-period shown
POST_YEARS = 6  # years of post-period shown


def make_population(n=N_POP, rng=RNG):
    """Synthetic workers with stable characteristics and earnings paths."""
    age = rng.integers(20, 46, n)
    sex = rng.integers(0, len(SEXES), n)
    race = rng.choice(len(RACES), n, p=[0.25, 0.25, 0.30, 0.12, 0.08])
    state = rng.integers(0, len(STATES), n)
    # Latent earning ability and yearly growth
    ability = rng.normal(0, 6_000, n)
    base = 24_000 + 600 * (age - 20) + ability
    growth = rng.normal(1_100, 500, n)
    # Unobserved motivation: only matters when confounding is turned on
    motivation = rng.normal(0, 1, n)
    return dict(age=age, sex=sex, race=race, state=state, base=base,
                growth=growth, motivation=motivation)


def earnings_paths(pop, years, conf_growth=0.0, rng=RNG):
    """Earnings matrix (n x len(years)), event time 0 = program year."""
    n = len(pop["age"])
    t = np.array(years)  # event time, e.g. -4..+6
    paths = (pop["base"][:, None]
             + pop["growth"][:, None] * (t[None, :] + PRE_YEARS)
             + conf_growth * pop["motivation"][:, None] * np.maximum(t[None, :] + PRE_YEARS, 0)
             + rng.normal(0, 1_500, (n, len(t))))
    return np.maximum(paths, 0)


def select_participants(pop, n_part, conf_select=0.0, rng=RNG):
    """Programs enroll lower-earning workers; confounding adds selection on motivation."""
    score = -pop["base"] / 8_000 + conf_select * pop["motivation"] + rng.normal(0, 1.2, len(pop["age"]))
    return np.argsort(score)[-n_part:]


def match_twins(pop, paths, participants, k=K_TWINS):
    """Digital-twins matching as described on the Opportunity Capital slides:
    exact on sex, race, state, and the ventile (20-quantile bin) of mean
    earnings in the 3 years before the program; within each cell, nearest
    neighbors on the full 3-year pre-program earnings path and age.
    Returns (twin index matrix, participants kept)."""
    pre = paths[:, PRE_YEARS - 3:PRE_YEARS]  # last 3 pre-period years
    pre_mean = pre.mean(1)
    edges = np.quantile(pre_mean, np.linspace(0, 1, N_VENTILES + 1)[1:-1])
    ventile = np.digitize(pre_mean, edges)
    pre_std, age_std = pre.std(), pop["age"].std()
    is_part = np.zeros(len(pop["age"]), bool)
    is_part[participants] = True

    # Bucket the comparison pool by exact-match cell
    cell = ((pop["sex"] * len(RACES) + pop["race"]) * len(STATES) + pop["state"]) * N_VENTILES + ventile
    pool_by_cell = {}
    pool_idx = np.where(~is_part)[0]
    for i in pool_idx:
        pool_by_cell.setdefault(cell[i], []).append(i)

    twins, kept = [], []
    for p in participants:
        cands = np.array(pool_by_cell.get(cell[p], []))
        if len(cands) < k:
            continue
        d = (((pre[cands] - pre[p]) ** 2).sum(1) / pre_std ** 2
             + ((pop["age"][cands] - pop["age"][p]) / age_std) ** 2)
        twins.append(cands[np.argsort(d, kind="stable")[:k]])
        kept.append(p)
    return np.array(twins), np.array(kept)


def true_effect_series(years, gain, dip):
    """Ground-truth effect: dip in program year, ~85% of gain in year 1, full after."""
    return np.array([0 if t < 0 else (dip if t == 0 else (0.85 * gain if t == 1 else gain))
                     for t in years])


def run_program(pop, years, gain, dip, conf=0.0, n_part=N_PARTICIPANTS,
                rct=False, rng=RNG):
    """Simulate one program; return trajectories and the matching estimate.

    With rct=True, additionally simulate a randomized trial: draw twice as
    many applicants through the same enrollment process, then randomize half
    into the program. The untreated half is the experimental control group."""
    paths = earnings_paths(pop, years, conf_growth=conf * 900, rng=rng)
    effect = true_effect_series(years, gain, dip)

    if rct:
        applicants = select_participants(pop, 2 * n_part, conf_select=conf, rng=rng)
        coin = rng.permutation(len(applicants))
        participants = applicants[coin[:n_part]]
        rct_control = applicants[coin[n_part:]]
    else:
        participants = select_participants(pop, n_part, conf_select=conf, rng=rng)
        rct_control = None

    paths_treated = paths.copy()
    paths_treated[participants] += effect[None, :]

    twins, kept = match_twins(pop, paths, participants)
    treat_mean = paths_treated[kept].mean(0)
    twin_paths = paths[twins.reshape(-1)].reshape(len(kept), K_TWINS, -1).mean(1)
    twin_mean = twin_paths.mean(0)
    # Per-participant difference paths give the sampling uncertainty
    diffs = paths_treated[kept] - twin_paths
    diff = diffs.mean(0)
    diff_sd = diffs.std(0, ddof=1)          # spread across participants
    diff_se = diff_sd / np.sqrt(len(kept))  # SE of the pooled mean
    # Spread of an individual counterfactual around their own twin average,
    # i.e. the 95% prediction band shown in the Twin Lab
    dev_sd = (diffs - effect[None, :]).std(0, ddof=1)
    post = years.index(2)
    est = float(diff[post:].mean())  # steady-state estimate (years 2+)
    # Std of per-participant steady-state effects, for cohort-size CI scaling
    post_sd = float(diffs[:, post:].mean(1).std(ddof=1))
    out = dict(treat=treat_mean, twins=twin_mean, diff=diff, diff_se=diff_se,
               diff_sd=diff_sd, dev_sd=dev_sd, post_sd=post_sd, effect=effect,
               estimate=est, participants=kept, twin_idx=twins, paths=paths_treated)
    if rct:
        rct_mean = paths[rct_control].mean(0)
        treat_all_mean = paths_treated[participants].mean(0)
        out["rct_control"] = rct_mean
        out["rct_diff"] = treat_all_mean - rct_mean
    return out


def r(x):
    return [round(float(v)) for v in np.asarray(x)]


def build_evaluated_trajectories(pop, years):
    from programs import EVALUATED, DIRECTORY
    out = {}
    for name, meta in EVALUATED.items():
        has_rct = name == "Year Up"
        res = run_program(pop, years, meta["gain"], meta["dip"], rct=has_rct)
        cal_years = [meta["start_year"] + t for t in years]
        out[name] = {
            "slug": meta["slug"], "sector": meta["sector"], "model": meta["model"],
            "cost": meta["cost"], "gain": meta["gain"], "dip": meta["dip"],
            "evidence": meta["evidence"], "source": meta["source"],
            "years": cal_years, "eventTime": years,
            "treatment": r(res["treat"]), "twins": r(res["twins"]),
            "valueAdded": r(res["diff"]), "trueEffect": r(res["effect"]),
            # 95% confidence interval for a realistic single-program evaluation
            # cohort (N_EVAL participants), not the full pooled simulation, whose
            # ~700-worker precision would collapse the band to a hairline.
            "valueAddedLo": r(res["diff"] - 1.96 * res["diff_sd"] / np.sqrt(N_EVAL)),
            "valueAddedHi": r(res["diff"] + 1.96 * res["diff_sd"] / np.sqrt(N_EVAL)),
            "estimate": round(res["estimate"]),
            # Half-width of that 95% CI around the steady-state estimate
            "estimateCI": round(1.96 * res["post_sd"] / np.sqrt(N_EVAL)),
            "rctControl": r(res["rct_control"]) if has_rct else None,
            "rctEffect": r(res["rct_diff"]) if has_rct else None,
            "vintages": ({str(k): v for k, v in meta["vintages"].items()}
                         if meta["vintages"] else None),
            "sites": ({s: {str(k): v for k, v in d.items()} for s, d in meta["sites"].items()}
                      if meta["sites"] else None),
        }
    return {"directory": DIRECTORY, "evaluated": out}


def build_scatter(pop, years):
    """Matching estimate vs known truth for many simulated programs,
    at three levels of unobserved confounding."""
    true_gains = [0, 1_500, 3_000, 4_500, 6_000, 7_500, 9_000, 11_000,
                  13_000, 15_000, 17_000, 20_000]
    out = {}
    for conf, label in [(0.0, "none"), (1.0, "moderate"), (2.0, "strong")]:
        pts = []
        for g in true_gains:
            res = run_program(pop, years, gain=g, dip=-0.4 * g if g else 0,
                              conf=conf * 0.45, n_part=400)
            pts.append(dict(truth=g, estimate=round(res["estimate"])))
        out[label] = pts
    return out


def main():
    years = list(range(-PRE_YEARS, POST_YEARS + 1))
    pop = make_population()

    programs = build_evaluated_trajectories(pop, years)

    # Twin examples need consistent paths: rebuild simply
    res = run_program(pop, years, gain=9_000, dip=-4_000)
    paths = res["paths"]
    # Show participants who match their twins closely before the program (every
    # pre-program year inside the confidence band) and then rise clearly above it
    # afterwards, so the program effect is visible for the individual: in most
    # post-program years their earnings sit above the upper band edge. The band
    # is the 95% CI of the twin-average counterfactual estimate (the individual
    # prediction spread, tightened by averaging K twins), not a single-draw PI.
    band = 1.96 * res["dev_sd"] / np.sqrt(K_TWINS)
    twin_avg = paths[res["twin_idx"].reshape(-1)].reshape(len(res["participants"]), K_TWINS, -1).mean(1)
    dev = res["paths"][res["participants"]] - twin_avg
    pre_matched = (np.abs(dev[:, :PRE_YEARS]) <= band[None, :PRE_YEARS]).all(1)
    post = years.index(1)  # first post-program year (program-year dip excluded)
    above = (dev[:, post:] > band[None, post:]).sum(1)
    eligible = np.where(pre_matched & (above >= 4))[0]

    examples = []
    for j in RNG.choice(eligible, 6, replace=False):
        p = int(res["participants"][j])

        def describe(i):
            return dict(id=int(i), age=int(pop["age"][i]), sex=SEXES[pop["sex"][i]],
                        race=RACES[pop["race"][i]], state=STATES[pop["state"][i]],
                        earnings=r(paths[i]))
        examples.append(dict(participant=describe(p),
                             twins=[describe(int(t)) for t in res["twin_idx"][j]]))

    twinlab = dict(
        eventTime=years,
        populationSize=N_POP,
        nParticipants=N_PARTICIPANTS,
        kTwins=K_TWINS,
        matchVariables=["age", "sex", "race", "state", "earnings ventiles in 3 yrs. before program"],
        # 95% confidence band half-widths (per event year) for the twin-average
        # estimate of a participant's counterfactual earnings
        bandHalf=r(band),
        examples=examples,
        scatter=build_scatter(pop, years),
    )

    import pathlib
    outdir = pathlib.Path(__file__).parent.parent / "web" / "public" / "data"
    outdir.mkdir(parents=True, exist_ok=True)
    (outdir / "programs.json").write_text(json.dumps(programs, indent=1))
    (outdir / "twinlab.json").write_text(json.dumps(twinlab, indent=1))
    print(f"Wrote {outdir}/programs.json and twinlab.json")


if __name__ == "__main__":
    main()
