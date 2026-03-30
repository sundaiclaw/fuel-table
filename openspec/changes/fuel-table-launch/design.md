# Design: Fuel Table Launch

## Context
The sketch contains two cues: "Table" and "Gas Station." That implies a product centered on rapid comparison of station data, not just a decorative map. The MVP should therefore prioritize a sortable table, then support station details and a lightweight geographic view.

## Goals
- Make comparison fast in a table-first interface.
- Let users inspect a station and submit a price update.
- Provide an AI recommendation path that explains trade-offs.
- Keep deployment and operations simple.

## Non-Goals
- Real geocoding, accounts, or external station APIs.
- Permanent crowdsourced storage.
- Native mobile apps.

## Decisions
- Use Node/Express plus static frontend assets for a fast Cloud Run deploy.
- Seed the app with realistic mock station data across a sample city.
- Use browser memory for report updates during the session.
- Use OpenRouter for the AI recommendation and explanation flow.

## Risks / Trade-offs
- Mock data keeps the app shippable but is not live market data.
- Session-local reports are not durable.
- The map view is schematic rather than a full GIS map.
