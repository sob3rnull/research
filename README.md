# Ayeyarwady Shoreline Study demo

This repository contains a browser demo for the proposed UIT Yangon study, **A Study on Coastal Shoreline Changes and Their Impacts on Local Communities in the Ayeyarwady Delta Using Satellite-Based Research**. All preloaded shoreline geometry and measurements are fictional. No real community data is included.

## Run it

1. Clone this repository.
2. Run `python -m http.server 8000` in the repository directory.
3. Open `http://localhost:8000`.

The three files `index.html`, `style.css`, and `app.js` have no package install step. Local browser storage keeps demo records. Export a private backup before clearing site data.

## Demo path

1. Open **Atlas**. Show the illustrative shoreline lines, transect, displacement, annual rate, and uncertainty label.
2. Open **Fieldwork**. Save a coastal observation with a note and optional photo. A photo requires recorded permission.
3. Save a household survey. Select **No / refusal** to show that the questionnaire closes without answers.
4. Open **Mentor review** and accept a fictional survey. It stays private until publication.
5. Open **GIS import** and upload a reviewed measurement CSV using the columns below. The demo validates columns, numbers, periods, and the sample transect ID `T-01`.
6. Open **Publication**. Write English and Burmese community summaries and publish. Return to **Atlas** to see the published summary and reviewed measurement.

Sample CSV

```csv
transect_id,from_period,to_period,displacement_m,endpoint_rate_m_per_year,uncertainty_m
T-01,2019-01-01,2024-01-01,-8,-1.6,12
```

## What the study proposal requires

- Select one coastal township and a manageable shoreline segment after checking access, community agreement, transport, and imagery. Target one or two nearby communities.
- Map at least three comparable observation periods. The proposal's 2016, 2020, and 2025 dates are provisional. Sentinel-2 is primary, with Landsat historical context where suitable.
- Define a repeatable shoreline indicator for muddy, vegetated, or open coast. Measure signed movement and annual rate along fixed transects. Report tide, season, pixel, alignment, and tracing uncertainty. Movement inside the uncertainty range must not become definite erosion or accretion.
- Approach about 40 adult household representatives and five key informants. Document the sampling list or route, interval, starting point, refusals, and incomplete responses.
- Train 15 volunteers in five groups of three under two mentors. The proposed visit lasts three days and two nights. Survey before the awareness session for about 30 residents.
- Summarize valid survey answers with their per-question denominators, code interview themes, and distinguish reported experiences from satellite measurements and field observations.
- Produce period maps, a transect summary, survey and interview findings, an integrated report, and a short community version within six months.
- Keep records coded and private. Ask separate media permission. Return the final summary and map via a nominated community contact.

The proposal's funding figures conflict. Its objective states a ceiling of MMK 3,000,000, the budget introduction says MMK 5,000,000, and the budget table totals MMK 6,600,000. Reconcile these before using the budget for software or field commitments.

## Decisions made for the web app

- One app serves private field collection and a public atlas.
- Field forms and the public atlas use Burmese and English. Research controls use English. Burmese text in the demo requires review by the field team.
- Volunteers save forms and photos offline, then sync later in the production design. Stable record and attachment IDs must make retries safe.
- The research lead measures and checks shoreline changes in GIS. The app imports reviewed GeoJSON layers and CSV measurements.
- Field evidence consists of written notes, dated coastal photos, and optional GPS observations. Interview audio is outside the selected scope.
- Mentors review records before analysis. Core researchers approve publication. The public release includes only approved map layers, aggregated survey counts, themes, translations, and report files.
- No observation beside a transect should claim that shoreline change caused a particular household loss.

## Current demo and production work

This demo runs locally in one browser. It stores forms in localStorage, validates one simple CSV, simulates mentor acceptance, and publishes a local snapshot. The map drawing is illustrative. The language switch currently changes the summary language and some status text. It does not translate every interface label.

The production system requires authenticated team accounts, access controls, IndexedDB for robust offline forms and photos, an offline app shell, resumable and idempotent sync, private photo storage, proper GIS geometry import, complete bilingual wording, accepted-response denominators, review history, versioned releases, printable reports, and phone testing. The proposed architecture and milestones are in [Handoff](docs/HANDOFF.md).

## Evidence

The source proposal is the user supplied `Project 2.docx`. This repository keeps a summary of its requirements and the decisions made in this chat. It does not include the original document or private contact details.
