const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;
const OPENROUTER_BASE_URL = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || 'google/gemma-3-27b-it:free';
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/stations', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'stations.json'));
});

app.post('/api/recommend', async (req, res) => {
  try {
    if (!OPENROUTER_API_KEY) {
      return res.status(500).json({ error: 'Missing OPENROUTER_API_KEY' });
    }
    const { goal = 'cheapest gas', location = 'Downtown', stations = [] } = req.body || {};
    const prompt = `You are an assistant helping someone choose a gas station. Goal: ${goal}. Search area: ${location}. Given this station data: ${JSON.stringify(stations)}. Return strict JSON with shape {"stationId":"...","headline":"...","reason":"...","tips":["...","..."]}. Pick exactly one station.`;
    const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://www.sundai.club',
        'X-Title': 'Fuel Table'
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'You are concise, practical, and return valid JSON only.' },
          { role: 'user', content: prompt }
        ]
      })
    });
    if (!response.ok) {
      const details = await response.text();
      return res.status(502).json({ error: 'OpenRouter request failed', details });
    }
    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    return res.json({ model: OPENROUTER_MODEL, ...JSON.parse(content) });
  } catch (error) {
    return res.status(500).json({ error: 'Recommendation failed', details: error.message });
  }
});

app.get('/healthz', (_req, res) => res.json({ ok: true, model: OPENROUTER_MODEL }));
app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.listen(PORT, () => console.log(`Fuel Table listening on ${PORT}`));
