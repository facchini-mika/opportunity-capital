"""Program directory and evaluated-program data.

Directory names are real workforce training programs, taken from the
"5,000 job training programs in America" slide (Harvard EC50, Lecture 11,
2026; original source: Workforce Almanac, Harvard Project on Workforce).

Impact figures exist ONLY for the four programs discussed publicly by
Opportunity Insights / in published evaluations. All earnings trajectories
are simulated illustrations calibrated to those publicly cited magnitudes;
they are NOT real program data. See the Methods tab.
"""

# Real program names from the lecture slide (Source: Workforce Almanac)
DIRECTORY = [
    "Year Up", "Per Scholas", "Project QUEST", "Western Governors University",
    "Tech Impact", "Activate Work", "Upwardly Global", "Apprenti",
    "Jewish Vocational Services Bay Area", "PeopleShores", "PowerCorpsPHL",
    "Clinical Research Fastrack", "Community Learning Center Inc.",
    "CrossPurpose", "ForgeNow", "Pursuit", "Vehicles for Change",
    "Creating Coding Careers", "Free World", "Great Jobs KC", "Urban Ed",
    "i.c.stars", "Learning Alliance Corporation", "Generation USA",
    "Merit America", "CareerWise USA", "TechBridge", "EWIB",
    "Career Resources Inc.", "CWP BEST Chance Program",
    "TWP Platform to Employment", "TWP Health Career Academy",
    "First Step Staffing", "JobTrain", "Towards Employment",
    "Madison Strategies", "St. Nick's Alliance",
    "Jewish Vocational Services Boston", "WRTP | BIG STEP", "NPower",
    "Job Corps", "General Assembly", "Management Leadership for Tomorrow",
    "Sponsors for Educational Opportunity (SEO)", "The Mission Continues",
    "TechHire", "NetWerk", "Dallas College", "Valencia College",
    "League for Innovation in the Community College",
    "Texas Association of Community Colleges", "SkillUp",
    "Lorain County Community College", "Rogue Community College",
    "Colorado Mountain College",
]

# Programs with publicly cited impact estimates. Sources:
#  - Year Up / WGU figures: "Opportunity Markets" presentation, Opportunity
#    Capital, December 2025; Chetty, Fogel, Katz, Noray, Porter, Reisinger
#    (2025); PACE/YearUp RCT (2014 cohort).
#  - Per Scholas: WorkAdvance RCT (MDRC); Project QUEST: 11-year RCT follow-up.
# "gain" = approx. steady-state annual earnings impact (USD/yr),
# "dip" = program-year earnings dip, "cost" = upfront cost per participant.
EVALUATED = {
    "Year Up": dict(
        slug="year-up",
        sector="IT & financial operations",
        model="1-year sectoral training + corporate internship",
        cost=10_000, gain=9_000, dip=-4_000, start_year=2014,
        evidence="PACE randomized trial (2014) linked to tax records; digital-twins estimates 2008–2018",
        source="Chetty, Fogel, Katz, Noray, Porter, Reisinger (2025)",
        # Vintage effects cited in the talk: ~$3k (2008) rising to ~$12k (2018)
        vintages={2008: 3_000, 2010: 4_500, 2012: 6_500, 2014: 9_000, 2016: 10_500, 2018: 12_000},
        sites={"Site A": {2010: 4_000, 2012: 6_500, 2014: 9_500, 2016: 11_500, 2018: 13_500},
               "Site B": {2010: 4_500, 2012: 5_000, 2014: 5_500, 2016: 4_500, 2018: 4_000}},
    ),
    "Per Scholas": dict(
        slug="per-scholas",
        sector="Information technology",
        model="Tuition-free sectoral IT training (WorkAdvance model)",
        cost=8_000, gain=4_500, dip=-2_500, start_year=2013,
        evidence="WorkAdvance randomized trial (MDRC), sustained earnings gains at long-term follow-up",
        source="Hendra et al. (2016); Schaberg & Greenberg (2020)",
        vintages=None, sites=None,
    ),
    "Project QUEST": dict(
        slug="project-quest",
        sector="Healthcare occupations",
        model="Long-duration training + wraparound supports (San Antonio)",
        cost=11_500, gain=5_000, dip=-3_000, start_year=2006,
        evidence="Randomized trial with 11-year follow-up showing persistent ~$5k/yr gains",
        source="Roder & Elliott (2021)",
        vintages=None, sites=None,
    ),
    "Western Governors University": dict(
        slug="wgu",
        sector="Higher education (competency-based, online)",
        model="Accredited online degrees; Pell-eligible",
        cost=16_500, gain=15_000, dip=-3_000, start_year=2015,
        evidence="Digital-twins matching estimates cited for selected degree programs",
        source="Opportunity Capital presentation (December 2025)",
        vintages=None, sites=None,
    ),
}
