let stations = [];
let selectedId = null;

const els = {
  rows: document.getElementById('station-rows'),
  detail: document.getElementById('detail'),
  detailBadge: document.getElementById('detail-badge'),
  map: document.getElementById('map'),
  aiResult: document.getElementById('ai-result'),
  modelPill: document.getElementById('model-pill'),
  search: document.getElementById('search'),
  fuel: document.getElementById('fuel-filter'),
  sort: document.getElementById('sort-by'),
  goal: document.getElementById('goal-select'),
  location: document.getElementById('location-select')
};

function money(value) {
  return `$${value.toFixed(2)}`;
}

function getVisibleStations() {
  const query = els.search.value.trim().toLowerCase();
  const fuel = els.fuel.value;
  const sortBy = els.sort.value;
  const filtered = stations.filter(station => {
    const hay = `${station.name} ${station.brand}`.toLowerCase();
    return !query || hay.includes(query);
  });
  filtered.sort((a, b) => {
    if (sortBy === 'distance') return a.distance - b.distance;
    if (sortBy === 'rating') return b.rating - a.rating;
    return a.fuels[fuel] - b.fuels[fuel];
  });
  return filtered;
}

function renderRows() {
  const fuel = els.fuel.value;
  const visible = getVisibleStations();
  els.rows.innerHTML = visible.map(station => `
    <tr class="station-row ${station.id === selectedId ? 'active' : ''}" data-id="${station.id}">
      <td>
        <div class="station-name">${station.name}</div>
        <div class="small">${station.brand} · ${station.address}</div>
      </td>
      <td>${money(station.fuels[fuel])}</td>
      <td>${station.distance.toFixed(1)} mi</td>
      <td>${station.rating.toFixed(1)}</td>
      <td>${station.amenities.slice(0, 2).map(tag => `<span class="tag">${tag}</span>`).join('')}</td>
    </tr>
  `).join('');
  if (!selectedId && visible.length) selectedId = visible[0].id;
}

function renderMap() {
  const visible = getVisibleStations();
  els.map.innerHTML = visible.map(station => `
    <button class="pin ${station.id === selectedId ? 'active' : ''}" data-id="${station.id}" style="left:${station.x}%; top:${station.y}%">
      <strong>${station.name}</strong><br>${money(station.fuels[els.fuel.value])}
    </button>
  `).join('');
}

function renderDetail() {
  const station = stations.find(item => item.id === selectedId);
  if (!station) {
    els.detail.innerHTML = '<div class="empty">Select a station to see details.</div>';
    return;
  }
  els.detailBadge.textContent = station.name;
  els.detail.innerHTML = `
    <div class="detail-card">
      <h3>${station.name}</h3>
      <p>${station.address} · ${station.hours}</p>
      <div>${station.amenities.map(tag => `<span class="tag">${tag}</span>`).join('')}</div>
      <div class="fuel-grid">
        ${Object.entries(station.fuels).map(([fuel, price]) => `<div class="metric"><span>${fuel}</span><strong>${money(price)}</strong></div>`).join('')}
      </div>
      <div class="metric"><span>Latest session report</span><strong>${station.lastReport || 'No recent report'}</strong></div>
      <form id="report-form" class="report-form">
        <select id="report-fuel">${Object.keys(station.fuels).map(fuel => `<option>${fuel}</option>`).join('')}</select>
        <input id="report-price" type="number" step="0.01" min="0" placeholder="New price" required />
        <button type="submit">Report</button>
      </form>
      <div class="inline-actions">
        <a class="tag" href="https://maps.google.com/?q=${encodeURIComponent(station.address)}" target="_blank" rel="noreferrer">Directions</a>
        <button id="share-station">Share</button>
      </div>
    </div>
  `;
  document.getElementById('report-form').addEventListener('submit', event => {
    event.preventDefault();
    const fuel = document.getElementById('report-fuel').value;
    const price = Number(document.getElementById('report-price').value);
    if (!Number.isFinite(price) || price <= 0) return;
    station.fuels[fuel] = price;
    station.lastReport = `${fuel} updated to ${money(price)} just now`;
    rerender();
  });
  document.getElementById('share-station').addEventListener('click', async () => {
    const text = `${station.name} — ${money(station.fuels[els.fuel.value])} for ${els.fuel.value} at ${station.address}`;
    await navigator.clipboard.writeText(text);
  });
}

async function askAi() {
  const visible = getVisibleStations().slice(0, 5);
  els.aiResult.innerHTML = 'Thinking through trade-offs...';
  els.modelPill.textContent = 'Thinking';
  const response = await fetch('/api/recommend', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ goal: els.goal.value, location: els.location.value, stations: visible })
  });
  const data = await response.json();
  if (!response.ok) {
    els.aiResult.innerHTML = `<div class="empty">${data.details || data.error}</div>`;
    els.modelPill.textContent = 'Error';
    return;
  }
  els.modelPill.textContent = data.model || 'Ready';
  const picked = stations.find(station => station.id === data.stationId) || visible[0];
  if (picked) selectedId = picked.id;
  els.aiResult.innerHTML = `
    <div class="ai-card">
      <h3>${data.headline}</h3>
      <p><strong>Recommended stop:</strong> ${picked ? picked.name : data.stationId}</p>
      <p>${data.reason}</p>
      <ul>${(data.tips || []).map(tip => `<li>${tip}</li>`).join('')}</ul>
    </div>
  `;
  rerender();
}

function rerender() {
  renderRows();
  renderMap();
  renderDetail();
}

els.rows.addEventListener('click', event => {
  const row = event.target.closest('[data-id]');
  if (!row) return;
  selectedId = row.getAttribute('data-id');
  rerender();
});
els.map.addEventListener('click', event => {
  const pin = event.target.closest('[data-id]');
  if (!pin) return;
  selectedId = pin.getAttribute('data-id');
  rerender();
});
[els.search, els.fuel, els.sort].forEach(el => el.addEventListener('input', rerender));
[els.fuel, els.sort].forEach(el => el.addEventListener('change', rerender));
document.getElementById('ask-ai').addEventListener('click', askAi);

fetch('/api/stations').then(res => res.json()).then(data => {
  stations = data;
  selectedId = stations[0]?.id || null;
  rerender();
});
