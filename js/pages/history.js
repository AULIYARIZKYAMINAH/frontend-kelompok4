/* ------------------------- HISTORY / CHART PAGE ------------------------- */
const HISTORY_METRICS = {
  temperature: { label: 'Suhu (°C)', color: '#f59e0b' },
  humidity: { label: 'Kelembaban (%)', color: '#0ea5e9' },
  current: { label: 'Arus (A)', color: '#2457eb' },
  power: { label: 'Daya (W)', color: '#10b981' },
};

async function historyPage() {
  const f = state.historyFilter;
  let rows = [];
  let errorMsg = '';
  try {
    const params = new URLSearchParams();
    if (f.start) params.set('start', f.start);
    if (f.end) params.set('end', f.end);
    params.set('limit', f.limit);
    rows = await api(`/api/v1/sensors/history?${params.toString()}`);
    rows = (rows || []).slice().reverse(); // urut lama -> baru untuk grafik
  } catch (e) { errorMsg = e.message; }

  const metricOptions = Object.entries(HISTORY_METRICS).map(([key, m]) =>
    `<option value="${key}" ${f.metric === key ? 'selected' : ''}>${m.label}</option>`).join('');

  const tableRows = rows.slice().reverse().map(r => `
    <tr class="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
      <td class="py-2.5 text-xs text-slate-400 whitespace-nowrap">${fmtTime(r.created_at)}</td>
      <td class="py-2.5 text-sm">${r.temperature ?? '-'}°C</td>
      <td class="py-2.5 text-sm">${r.humidity ?? '-'}%</td>
      <td class="py-2.5 text-sm">${r.current ?? '-'} A</td>
      <td class="py-2.5 text-sm">${r.power ?? '-'} W</td>
      <td class="py-2.5">${statusBadge(r.status)}</td>
    </tr>`).join('') || `<tr><td colspan="6" class="text-center text-slate-400 py-8 text-sm">Tidak ada data pada rentang ini</td></tr>`;

  return `
    <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-6">
      <div class="flex items-center justify-between mb-5 flex-wrap gap-3">
        <h3 class="font-bold text-slate-800">Grafik Tren Sensor</h3>
        <form id="history-filter-form" class="flex items-end flex-wrap gap-3">
          <div>
            <label class="block text-[11px] text-slate-400 mb-1">Dari</label>
            <input type="datetime-local" name="start" value="${f.start}" class="text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-200">
          </div>
          <div>
            <label class="block text-[11px] text-slate-400 mb-1">Sampai</label>
            <input type="datetime-local" name="end" value="${f.end}" class="text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-200">
          </div>
          <div>
            <label class="block text-[11px] text-slate-400 mb-1">Metrik</label>
            <select name="metric" class="text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-200">${metricOptions}</select>
          </div>
          <button type="submit" class="bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-1.5 rounded-lg flex items-center gap-1.5">${ICONS.refresh} Filter</button>
        </form>
      </div>
      ${errorMsg ? `<div class="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-4 text-sm mb-4">${errorMsg}</div>` : ''}
      <div class="h-72">
        <canvas id="history-chart"></canvas>
      </div>
    </div>

    <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="font-bold text-slate-800">Tabel Riwayat (${rows.length} data)</h3>
      </div>
      <div class="overflow-x-auto max-h-[420px] overflow-y-auto">
        <table class="w-full text-left">
          <thead class="sticky top-0 bg-white"><tr class="text-xs text-slate-400 border-b border-slate-100">
            <th class="pb-2 font-medium">Waktu</th><th class="pb-2 font-medium">Suhu</th><th class="pb-2 font-medium">Kelembaban</th>
            <th class="pb-2 font-medium">Arus</th><th class="pb-2 font-medium">Daya</th><th class="pb-2 font-medium">Status</th>
          </tr></thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>
    </div>`;
}

function renderHistoryChart(rows) {
  const canvas = document.getElementById('history-chart');
  if (!canvas || typeof Chart === 'undefined') return;

  if (state.historyChart) {
    state.historyChart.destroy();
    state.historyChart = null;
  }

  const metric = state.historyFilter.metric;
  const meta = HISTORY_METRICS[metric] || HISTORY_METRICS.power;
  const labels = rows.map(r => fmtTime(r.created_at));
  const data = rows.map(r => r[metric] ?? null);

  state.historyChart = new Chart(canvas.getContext('2d'), {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: meta.label,
        data,
        borderColor: meta.color,
        backgroundColor: meta.color + '22',
        tension: 0.35,
        fill: true,
        pointRadius: 0,
        spanGaps: true,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { maxTicksLimit: 8, font: { size: 10 } }, grid: { display: false } },
        y: { ticks: { font: { size: 10 } }, grid: { color: '#f1f5f9' } },
      },
    },
  });
}

