/* ------------------------- AKTUATOR PAGE ------------------------- */
async function aktuatorPage() {
  let latest = null;
  try { latest = await api('/api/v1/sensors/latest'); } catch (e) {}
  const relayOn = latest?.relay === 'ON';
  const mode = latest?.mode || 'AUTO';

  return `
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div class="flex items-start gap-4 mb-6">
        <div class="w-12 h-12 shrink-0 rounded-xl bg-brand-600 text-white flex items-center justify-center">${ICONS.fan}</div>
        <div>
          <h3 class="font-bold text-slate-800">Kipas / Relay</h3>
          <p class="text-sm text-slate-500 mt-1 leading-relaxed">Aktuator berupa modul relay yang menyalakan/mematikan kipas pendingin. Kontrol manual hanya aktif ketika mode operasi sedang <b>MANUAL</b> saat mode <b>AUTO</b>, suhu ruangan yang otomatis menentukan nyala/mati kipas.</p>
        </div>
      </div>

      <div id="aktuator-relay-status" class="flex items-center justify-between bg-slate-50 rounded-xl px-5 py-4 mb-5">
        <div>
          <div class="text-xs text-slate-400">Status Kipas Saat Ini</div>
          <div class="text-lg font-bold ${relayOn ? 'text-emerald-600' : 'text-slate-500'}">${relayOn ? 'MENYALA' : 'MATI'}</div>
        </div>
        ${statusBadge(relayOn ? 'ON' : 'OFF')}
      </div>

      <div class="flex gap-3">
        <button id="btn-relay-on" ${mode==='AUTO' ? 'disabled' : ''} class="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition
          ${mode==='AUTO' ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-emerald-600 text-white hover:bg-emerald-700'}">
          ${ICONS.power} Nyalakan
        </button>
        <button id="btn-relay-off" ${mode==='AUTO' ? 'disabled' : ''} class="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition
          ${mode==='AUTO' ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-rose-600 text-white hover:bg-rose-700'}">
          ${ICONS.power} Matikan
        </button>
      </div>
      ${mode==='AUTO' ? `<p class="text-xs text-amber-600 mt-3 flex items-center gap-1.5">${ICONS.alert} Ganti ke mode MANUAL dulu untuk mengendalikan kipas secara manual.</p>` : ''}
      ${!isAdmin() ? `<p class="text-xs text-slate-400 mt-3">Akun kamu bersifat viewer (read-only) — hanya admin yang bisa mengendalikan aktuator.</p>` : ''}
    </div>

    <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div class="flex items-start gap-4 mb-6">
        <div class="w-12 h-12 shrink-0 rounded-xl bg-brand-600 text-white flex items-center justify-center">${ICONS.settings}</div>
        <div>
          <h3 class="font-bold text-slate-800">Mode Operasi</h3>
          <p class="text-sm text-slate-500 mt-1 leading-relaxed">
            <b>AUTO</b> — ESP32 otomatis menyalakan kipas ketika suhu melewati ambang batas tertentu, dan mematikan saat suhu turun.<br>
            <b>MANUAL</b> — kipas dikendalikan sepenuhnya lewat tombol fisik atau dashboard ini.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <button id="btn-mode-auto" class="py-4 rounded-xl border-2 font-semibold text-sm transition
          ${mode==='AUTO' ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-500 hover:border-brand-300'}">
          AUTO
        </button>
        <button id="btn-mode-manual" class="py-4 rounded-xl border-2 font-semibold text-sm transition
          ${mode==='MANUAL' ? 'border-amber-500 bg-amber-50 text-amber-700' : 'border-slate-200 text-slate-500 hover:border-amber-300'}">
          MANUAL
        </button>
      </div>
      ${!isAdmin() ? `<p class="text-xs text-slate-400 mt-4">Hanya admin yang bisa mengganti mode operasi.</p>` : ''}
    </div>
  </div>`;
}

function updateAktuatorLive() {
  loadPage();
}

