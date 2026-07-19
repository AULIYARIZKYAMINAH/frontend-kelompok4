/* ------------------------- DEVICES PAGE (admin, read-only) ------------------------- */
function componentStatusBadge(type, status) {
  const s = (status || '').toLowerCase();
  const positive = ['aktif', 'on'].includes(s);
  const negative = ['tidak ada data', 'tidak diketahui', 'off'].includes(s);
  const cls = positive ? 'bg-emerald-50 text-emerald-600' : (s === 'off' ? 'bg-slate-100 text-slate-500' : 'bg-slate-100 text-slate-400');
  return `<span class="text-[11px] font-semibold px-2 py-0.5 rounded-full ${cls}">${status}</span>`;
}

async function devicesPage() {
  let devices = [];
  let errorMsg = '';
  try { devices = await api('/api/v1/devices'); } catch (e) { errorMsg = e.message; }

  const onlineCount = devices.filter(d => d.status === 'online').length;

  const deviceCards = devices.map(d => `
    <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div class="flex items-center justify-between mb-1">
        <div>
          <div class="font-bold text-slate-800">${d.name || d.device_id}</div>
          <div class="text-xs text-slate-400 font-mono">${d.device_id}${d.ip ? ' · ' + d.ip : ''}</div>
        </div>
        <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full ${d.status === 'online' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}">
          <span class="w-1.5 h-1.5 rounded-full ${d.status === 'online' ? 'bg-emerald-500' : 'bg-slate-400'}"></span>
          ${d.status === 'online' ? 'Online' : 'Offline'}
        </span>
      </div>
      <div class="text-xs text-slate-400 mb-4">Terakhir terlihat: ${fmtTime(d.last_seen)}</div>

      <div class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Komponen</div>
      <div class="divide-y divide-slate-50">
        ${(d.components || []).map(c => `
          <div class="flex items-center justify-between py-2.5">
            <div class="flex items-center gap-2.5">
              <span class="text-slate-400">${c.type === 'sensor' ? ICONS.thermo : ICONS.fan}</span>
              <div>
                <div class="text-sm font-medium text-slate-700">${c.name}</div>
                ${c.detail ? `<div class="text-xs text-slate-400">${c.detail}</div>` : ''}
              </div>
            </div>
            ${componentStatusBadge(c.type, c.status)}
          </div>`).join('') || `<div class="text-sm text-slate-400 py-3">Belum ada data komponen</div>`}
      </div>
    </div>`).join('') || `<div class="col-span-full text-center text-slate-400 py-12 text-sm bg-white rounded-2xl border border-slate-100">Belum ada device yang mengirim data</div>`;

  return `
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
      <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <div class="text-xs text-slate-400">Total Device</div>
        <div class="text-2xl font-bold text-slate-800 mt-1">${devices.length}</div>
      </div>
      <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <div class="text-xs text-slate-400">Online</div>
        <div class="text-2xl font-bold text-emerald-600 mt-1">${onlineCount}</div>
      </div>
      <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <div class="text-xs text-slate-400">Offline</div>
        <div class="text-2xl font-bold text-slate-500 mt-1">${devices.length - onlineCount}</div>
      </div>
    </div>

    ${errorMsg ? `<div class="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-4 text-sm mb-4">${errorMsg}</div>` : ''}

    <div class="flex items-center justify-between mb-4">
      <p class="text-xs text-slate-400">Halaman ini bersifat pemantauan saja (read-only). Device & komponennya otomatis terdeteksi begitu ESP32 publish telemetry lewat MQTT — dianggap online kalau ada data dalam 30 detik terakhir.</p>
      <button id="devices-refresh" class="shrink-0 ml-4 text-xs font-medium text-brand-600 hover:text-brand-700 flex items-center gap-1">${ICONS.refresh} Refresh</button>
    </div>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">${deviceCards}</div>`;
}

