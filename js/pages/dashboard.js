/* ------------------------- DASHBOARD PAGE ------------------------- */
async function dashboardPage() {
  let latest = null, history = [];
  try { latest = await api('/api/v1/sensors/latest'); } catch (e) {}
  try { history = await api('/api/v1/sensors/history?limit=30'); } catch (e) {}
  state.latest = latest;
  state.history = history;

  const t = latest?.temperature ?? '--';
  const h = latest?.humidity ?? '--';
  const c = latest?.current ?? '--';
  const p = latest?.power ?? '--';
  const relayOn = latest?.relay === 'ON';
  const mode = latest?.mode || 'AUTO';
  const status = latest?.status || 'NORMAL';

  const sparkline = (arr, key, color) => {
    if (!arr || arr.length < 2) return '';
    const vals = arr.slice().reverse().map(r => r[key] ?? 0);
    const max = Math.max(...vals, 1), min = Math.min(...vals, 0);
    const w = 140, hgt = 36;
    const pts = vals.map((v,i) => `${(i/(vals.length-1))*w},${hgt - ((v-min)/(max-min||1))*hgt}`).join(' ');
    return `<svg viewBox="0 0 ${w} ${hgt}" class="w-full h-9 mt-2"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  };

  const card = (label, value, unit, icon, sub, spark) => `
    <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      <div class="flex items-center gap-3 mb-3">
        <div class="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center">${icon}</div>
        <div class="text-sm font-medium text-slate-500">${label}</div>
      </div>
      <div class="text-2xl font-extrabold text-slate-800">${value}<span class="text-base font-semibold text-slate-400 ml-1">${unit}</span></div>
      <div class="text-xs text-slate-400 mt-1">${sub}</div>
      ${spark}
    </div>`;

  const historyRows = (history || []).slice(0, 8).map(r => `
    <tr class="border-b border-slate-50 last:border-0">
      <td class="py-2 text-xs text-slate-400">${fmtTime(r.created_at)}</td>
      <td class="py-2 text-sm font-medium">${r.temperature ?? '-'}°C</td>
      <td class="py-2 text-sm font-medium">${r.humidity ?? '-'}%</td>
      <td class="py-2 text-sm font-medium">${r.power ?? '-'} W</td>
      <td class="py-2">${statusBadge(r.relay === 'ON' ? 'ON' : 'OFF')}</td>
    </tr>`).join('') || `<tr><td colspan="5" class="text-center text-slate-400 py-6 text-sm">Belum ada data</td></tr>`;

  return `
  <div id="dash-cards" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
    ${card('Suhu (DHT11)', t, '°C', ICONS.thermo, 'Sensor suhu ruangan', sparkline(history,'temperature','#2457eb'))}
    ${card('Kelembaban (DHT11)', h, '%', ICONS.droplet, 'Kelembaban udara', sparkline(history,'humidity','#0ea5e9'))}
    ${card('Arus (ACS712)', c, 'A', ICONS.current, 'Arus terukur saat relay ON', sparkline(history,'current','#f59e0b'))}
    ${card('Daya', p, 'W', ICONS.power, 'Estimasi daya kipas', sparkline(history,'power','#10b981'))}
  </div>

  <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
    <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="font-bold text-slate-800">Riwayat Data Sensor</h3>
        <span class="text-xs text-slate-400">30 data terakhir</span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead><tr class="text-xs text-slate-400 border-b border-slate-100">
            <th class="pb-2 font-medium">Waktu</th><th class="pb-2 font-medium">Suhu</th>
            <th class="pb-2 font-medium">Kelembaban</th><th class="pb-2 font-medium">Daya</th><th class="pb-2 font-medium">Kipas</th>
          </tr></thead>
          <tbody id="dash-history-body">${historyRows}</tbody>
        </table>
      </div>
    </div>

    <div class="flex flex-col gap-6">
      <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <h3 class="font-bold text-slate-800 mb-4">Status Perangkat</h3>
        <div id="dash-device-status" class="flex flex-col gap-3">
          ${deviceStatusBlock(latest, status, relayOn, mode)}
        </div>
      </div>
      <div class="bg-gradient-to-br from-brand-600 to-brand-700 rounded-2xl p-6 text-white">
        <div class="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center mb-3">${ICONS.fan}</div>
        <h3 class="font-bold mb-1">Kontrol Cepat</h3>
        <p class="text-brand-100 text-xs mb-4">Kelola relay kipas & mode operasi di halaman Aktuator.</p>
        <button data-nav="aktuator" class="nav-btn bg-white text-brand-700 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-brand-50 transition inline-flex items-center gap-1">
          Buka Aktuator ${ICONS.chevron}
        </button>
      </div>
    </div>
  </div>`;
}

function deviceStatusBlock(latest, status, relayOn, mode) {
  return `
    <div class="flex items-center justify-between py-2 border-b border-slate-50">
      <span class="text-sm text-slate-500">Status Sistem</span>
      ${statusBadge(status)}
    </div>
    <div class="flex items-center justify-between py-2 border-b border-slate-50">
      <span class="text-sm text-slate-500">Kipas (Relay)</span>
      ${statusBadge(relayOn ? 'ON' : 'OFF')}
    </div>
    <div class="flex items-center justify-between py-2 border-b border-slate-50">
      <span class="text-sm text-slate-500">Mode Operasi</span>
      <span class="text-xs font-semibold px-2.5 py-1 rounded-full ${mode === 'AUTO' ? 'bg-brand-50 text-brand-600' : 'bg-amber-50 text-amber-600'}">${mode}</span>
    </div>
    <div class="flex items-center justify-between py-2">
      <span class="text-sm text-slate-500">IP Perangkat</span>
      <span class="text-sm font-medium text-slate-700">${latest?.ip || '-'}</span>
    </div>
    <div class="flex items-center justify-between pt-2">
      <span class="text-sm text-slate-500">Update terakhir</span>
      <span class="text-xs text-slate-400">${latest ? fmtTime(latest.created_at) : '-'}</span>
    </div>`;
}

function updateDashboardLive() {
  const el = document.getElementById('dash-cards');
  if (!el || !state.latest) return;
  loadPage(); // simplest reliable refresh
}

