# Fuel Table

Fuel Table is a table-first gas station comparison app inspired by the supplied whiteboard sketch. It helps users compare nearby stations, inspect prices and amenities, submit a local price report, and ask AI which stop best fits their goal.

## What it does
- Shows a sortable table of seeded gas stations
- Supports sorting by price, distance, or rating
- Includes a schematic map panel and station detail view
- Lets the user submit a local session-only fuel price report
- Uses a real OpenRouter-backed AI advisor to recommend the best stop

## How to Run (from zero)
1. **Prerequisites**
   - Node.js 22+
   - An OpenRouter API key
2. **Clone**
   - `git clone https://github.com/sundaiclaw/fuel-table.git`
3. **Enter the folder**
   - `cd fuel-table`
4. **Install dependencies**
   - `npm install`
5. **Set environment variables**
   - `export OPENROUTER_API_KEY=your_key_here`
   - `export OPENROUTER_BASE_URL=https://openrouter.ai/api/v1`
   - `export OPENROUTER_MODEL=google/gemma-3-27b-it:free`
6. **Run the app**
   - `npm start`
7. **Open locally**
   - Visit `http://localhost:8080`

## Limitations / known gaps
- Station data is seeded, not live from real providers
- Price reports are session-local and not stored server-side
- The map is schematic rather than a full GIS integration

Build on Sundai Club on March 30, 2026  
Sundai Project: https://www.sundai.club/projects/3f988c55-19e7-48c7-85cc-2952a70e292b
