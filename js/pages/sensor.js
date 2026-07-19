/* ------------------------- SENSOR PAGE ------------------------- */
async function sensorPage() {
  let latest = null, history = [];
  try { latest = await api('/api/v1/sensors/latest'); } catch (e) {}
  try { history = await api('/api/v1/sensors/history?limit=50'); } catch (e) {}

  const sensors = [
    {
      name: 'DHT11 — Sensor Suhu & Kelembaban',
      icon: ICONS.thermo,
      desc: 'Mengukur suhu ruangan (°C) dan kelembaban udara (%RH) di sekitar ESP32. Data ini dipakai sistem untuk menentukan kapan kipas harus menyala secara otomatis (mode AUTO).',
      readings: [
        { label: 'Suhu saat ini', value: `${latest?.temperature ?? '--'} °C` },
        { label: 'Kelembaban saat ini', value: `${latest?.humidity ?? '--'} %` },
      ],
    },
    {
      name: 'ACS712 — Sensor Arus Listrik',
      icon: ICONS.current,
      desc: 'Mengukur arus listrik (Ampere) yang mengalir ke beban/kipas. Hanya terbaca saat relay dalam kondisi ON. Dari nilai arus ini, sistem menghitung estimasi daya (Watt) yang terpakai.',
      readings: [
        { label: 'Arus saat ini', value: `${latest?.current ?? '--'} A` },
        { label: 'Estimasi daya', value: `${latest?.power ?? '--'} W` },
      ],
    },
  ];

  const sensorCards = sensors.map(s => `
    <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div class="flex items-start gap-4">
        <div class="w-12 h-12 shrink-0 rounded-xl bg-brand-600 text-white flex items-center justify-center">${s.icon}</div>
        <div class="flex-1">
          <h3 class="font-bold text-slate-800">${s.name}</h3>
          <p class="text-sm text-slate-500 mt-1 leading-relaxed">${s.desc}</p>
          <div class="grid grid-cols-2 gap-3 mt-4">
            ${s.readings.map(r => `
              <div class="bg-slate-50 rounded-xl px-4 py-3">
                <div class="text-xs text-slate-400">${r.label}</div>
                <div class="text-lg font-bold text-slate-800">${r.value}</div>
              </div>`).join('')}
          </div>
        </div>
      </div>
    </div>`).join('');

  const rows = (history || []).map(r => `
    <tr class="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
      <td class="py-2.5 text-xs text-slate-400">${fmtTime(r.created_at)}</td>
      <td class="py-2.5 text-sm">${r.temperature ?? '-'}°C</td>
      <td class="py-2.5 text-sm">${r.humidity ?? '-'}%</td>
      <td class="py-2.5 text-sm">${r.current ?? '-'} A</td>
      <td class="py-2.5 text-sm">${r.power ?? '-'} W</td>
      <td class="py-2.5">${statusBadge(r.status)}</td>
    </tr>`).join('') || `<tr><td colspan="6" class="text-center text-slate-400 py-6 text-sm">Belum ada data sensor</td></tr>`;

  return `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">${sensorCards}</div>
    <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="font-bold text-slate-800">Riwayat Pembacaan Sensor</h3>
        <button id="sensor-refresh" class="text-xs font-medium text-brand-600 hover:text-brand-700 flex items-center gap-1">${ICONS.refresh} Refresh</button>
      </div>
      <div class="overflow-x-auto max-h-[420px] overflow-y-auto">
        <table class="w-full text-left">
          <thead class="sticky top-0 bg-white"><tr class="text-xs text-slate-400 border-b border-slate-100">
            <th class="pb-2 font-medium">Waktu</th><th class="pb-2 font-medium">Suhu</th><th class="pb-2 font-medium">Kelembaban</th>
            <th class="pb-2 font-medium">Arus</th><th class="pb-2 font-medium">Daya</th><th class="pb-2 font-medium">Status</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>`;
}

