"""Convert the REAL Fading American Dream data to dashboard JSON.

Source: Chetty, Grusky, Hell, Hendren, Manduca, Narang (Science 2017),
"The Fading American Dream: Trends in Absolute Income Mobility Since 1940".
Online Data Table 1, downloaded from opportunityinsights.org (committed to
data/ for reproducibility). We use the official `cohort_mean` column:
the fraction of children earning more than their parents, by birth cohort.
This is the one dataset in the dashboard that is real, not simulated.
"""

import json
import pathlib

import openpyxl

HERE = pathlib.Path(__file__).parent
XLSX = HERE / "data" / "table1_national_absmob_by_cohort_parpctile.xlsx"


def main():
    ws = openpyxl.load_workbook(XLSX)["Sheet1"]
    rows = list(ws.iter_rows(values_only=True))
    idx = rows[0].index("cohort_mean")
    series = [
        {"cohort": int(row[0]), "absMobility": round(100 * row[idx], 1)}
        for row in rows[1:]
    ]
    out = {
        "source": "Chetty, Grusky, Hell, Hendren, Manduca, Narang (Science 2017), Online Data Table 1",
        "url": "https://opportunityinsights.org/paper/the-fading-american-dream/",
        "series": series,
    }
    outdir = HERE.parent / "web" / "public" / "data"
    (outdir / "fading.json").write_text(json.dumps(out, indent=1))
    print(f"Wrote {outdir}/fading.json ({series[0]} ... {series[-1]})")


if __name__ == "__main__":
    main()
