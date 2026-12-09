# Technical handoff

## Goal and status

Build a web application that supports the Ayeyarwady Delta shoreline research workflow from offline field collection through mentor review, GIS import, publication, and public exploration. The current repository contains a **local demonstration**. It is not a deployed research system.

The two audiences are study staff and public readers. Volunteers collect household surveys, key informant notes, and coastal observations. Mentors check submissions. A research lead imports GIS results. Core researchers publish an approved bilingual release. Residents and assessors explore its map and findings.

## Proposed screens

| Screen | Main work |
| --- | --- |
| Field home | Prepare the phone, see form version, resume drafts, see local and received statuses, sync. |
| Household survey | Record consent, refusal or incomplete outcome, coded answers, and questionnaire version. |
| Interview | Record consent and written notes in the original language. |
| Coastal observation | Record feature, date, note, optional GPS, and a dated photo with separate permission. |
| Mentor review | Review assigned teams, return a revision with a reason, or accept for analysis. |
| GIS import | Stage dated shorelines, fixed transects, measurement CSV, sources, indicator, and uncertainty method. |
| Release preview | Inspect eligible counts, denominators, themes, two language versions, maps, and downloads. |
| Public atlas | Compare periods, select a transect, read reviewed numbers and uncertainty, see aggregated findings. |

## Proposed implementation

Use one Next.js app with an installable offline field interface. Store local drafts and photo blobs in IndexedDB. A service worker caches form screens and both reviewed language packs. Supabase Auth, Postgres, and a private Storage bucket would handle staff accounts, records, and photos. Next.js API handlers would enforce workflow transitions. Leaflet would show reviewed GeoJSON layers. This is a proposal and should be checked against current documentation before implementation.

Keep stable question and option IDs across languages. Preserve the selected answer and field position during a language switch. Keep free text in its entered language.

Generate a record ID and operation ID on the phone. Save locally before displaying a successful save status. On sync, the server returns the same receipt for a replay. A conflict preserves the local edit. A photo has its own ID and receipt. Show **Record received · photo pending** until the photo is verified. Retain pending work across an expired login. Require the original account for recovery on a shared device.

### Suggested data

- `staff_memberships` for account, study, team, role, and mentor assignment.
- `form_versions` for bilingual consent and questionnaire definitions.
- `field_records` and `record_revisions` for coded data and review state.
- `attachments` for private photo metadata, permission, size, checksum, and receipt.
- `review_decisions` for reviewer, revision, decision, reason, and time.
- `gis_dataset_versions`, `periods`, `transects`, and `measurements` for reviewed layers and values.
- `releases` for exact source revisions, approved aggregates, translations, report files, and publication time.

### Suggested API

- `PUT /api/field/records/{id}` accepts an immutable operation ID, form version, base revision, typed answers, and expected attachment IDs.
- `POST /api/field/records/{id}/photos` authorizes one private attachment upload.
- `POST /api/field/records/{id}/photos/{photoId}/confirm` verifies size and checksum and issues a receipt.
- `POST /api/review/{id}/decision` checks reviewer assignment and current revision.
- `POST /api/research/imports` stages and validates GIS files with row and feature errors.
- `POST /api/research/releases/{id}/publish` approves one complete bilingual release.
- `GET /api/atlas/releases/{id}` returns only explicitly published fields.

### GIS package

Import `shorelines.geojson`, `transects.geojson`, and `measurements.csv`. Minimum CSV columns are `transect_id,from_period,to_period,displacement_m,endpoint_rate_m_per_year,uncertainty_m`. Include actual acquisition dates or windows, imagery source, coordinate system, shoreline indicator, sign convention, and residual tidal uncertainty. Validate geometry, IDs, dates, duplicate measurement keys, and numeric fields. An absent measurement is **Measurement unavailable**. Missing uncertainty is **Uncertainty not assessed**. Movement within estimated uncertainty is **Direction unclear**.

## Build order and acceptance

1. **Offline observation to mentor.** On an actual phone, prepare the app while online. Save a Burmese note and photo in airplane mode, close and reopen the app, reconnect, interrupt upload, and retry. The mentor receives one record and one photo.
2. **Field forms and review.** Add survey, interview, consent, refusal, pilot flags, and mentor return. A refusal contains no answers. Counts exclude refused, invalid, and superseded pilot records. Another team cannot retrieve private records or photos.
3. **GIS import.** Use three fictional periods and two transects. Reject an unknown transect ID by row. Preserve reviewed values and uncertainty status after correction.
4. **Public release.** Publish one bilingual release with map, accessible table, aggregates, themes, and reports. Stage a GIS correction and translation change. Both public languages stay on the previous release until the new one is approved. Check API responses and downloads for raw records, private photos, and household locations.
5. **Field rehearsal.** Test on representative phones with reviewed wording. Include low storage, denied photo or GPS permission, expired login, interrupted sync, and shared phone handover. Reconcile every local queue with mentor receipts before removing copies.

## Research tasks outside software

The team still must secure site and community agreement, screen imagery, map the shoreline, define a comparable indicator, calculate measurements and uncertainty, recruit and train volunteers, document sampling, facilitate the awareness session, interpret results, write recommendations, and deliver the final community summary and report. Preliminary maps for the awareness session should have a printed copy.

## Known demo limitations

The current static app stores data in localStorage. It offers no staff authentication, server sync, isolation between users, durable photo upload, full offline shell, actual GeoJSON import, real site map, or complete Burmese UI. Its mentor and publication actions are local simulations. Do not enter real household data into this demo.
