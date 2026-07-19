/* ------------------------- MQTT PAGE (admin) ------------------------- */
async function mqttPage() {
  let cfg = null, status = null;
  try { cfg = await api('/api/v1/mqtt-config'); } catch (e) {}
  try { status = await api('/api/v1/mqtt-config/status'); } catch (e) {}

  return `
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <div class="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div class="flex items-start gap-4 mb-6">
        <div class="w-12 h-12 shrink-0 rounded-xl bg-brand-600 text-white flex items-center justify-center">${ICONS.server}</div>
        <div>
          <h3 class="font-bold text-slate-800">Konfigurasi Broker MQTT</h3>
          <p class="text-sm text-slate-500 mt-1">Ganti alamat broker, port, username, dan password MQTT langsung dari sini. Backend akan otomatis reconnect ke broker baru tidak perlu edit file .env atau redeploy.</p>
        </div>
      </div>
      <form id="mqtt-form" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="sm:col-span-2">
          <label class="text-xs font-semibold text-slate-500">Broker / Host</label>
          <input name="broker" value="${cfg?.broker || ''}" required class="mt-1 w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
        </div>
        <div>
          <label class="text-xs font-semibold text-slate-500">Port</label>
          <input name="port" type="number" value="${cfg?.port || 8883}" required class="mt-1 w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
        </div>
        <div>
          <label class="text-xs font-semibold text-slate-500">Gunakan TLS</label>
          <select name="use_tls" class="mt-1 w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
            <option value="true" ${cfg?.use_tls ? 'selected' : ''}>Ya (port 8883 umum)</option>
            <option value="false" ${!cfg?.use_tls ? 'selected' : ''}>Tidak (port 1883 umum)</option>
          </select>
        </div>
        <div>
          <label class="text-xs font-semibold text-slate-500">Username MQTT</label>
          <input name="username" value="${cfg?.username || ''}" class="mt-1 w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
        </div>
        <div>
          <label class="text-xs font-semibold text-slate-500">Password MQTT <span class="text-slate-300 font-normal">(kosongkan jika tidak diganti)</span></label>
          <input name="password" type="password" placeholder="${cfg?.password_set ? '••••••••' : ''}" class="mt-1 w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
        </div>
        <div>
          <label class="text-xs font-semibold text-slate-500">Client ID</label>
          <input name="client_id" value="${cfg?.client_id || ''}" class="mt-1 w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
        </div>
        <div>
          <label class="text-xs font-semibold text-slate-500">Topic Telemetry (ESP32 → Backend)</label>
          <input name="topic_telemetry" value="${cfg?.topic_telemetry || ''}" class="mt-1 w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
        </div>
        <div>
          <label class="text-xs font-semibold text-slate-500">Topic Control (Backend → ESP32)</label>
          <input name="topic_control" value="${cfg?.topic_control || ''}" class="mt-1 w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
        </div>
        <div class="sm:col-span-2 flex items-center gap-3 mt-2">
          <button type="submit" id="mqtt-save-btn" class="bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl">Simpan & Sambungkan Ulang</button>
          <span id="mqtt-save-status" class="text-xs text-slate-400"></span>
        </div>
      </form>
    </div>

    <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 h-fit">
      <h3 class="font-bold text-slate-800 mb-4">Status Koneksi</h3>
      <div class="flex items-center gap-3 mb-4">
        <div class="w-3 h-3 rounded-full ${status?.connected ? 'bg-emerald-500' : 'bg-rose-500'}"></div>
        <span class="text-sm font-semibold ${status?.connected ? 'text-emerald-600' : 'text-rose-600'}">${status?.connected ? 'Terhubung ke broker' : 'Tidak terhubung'}</span>
      </div>
      <div class="text-xs text-slate-400 space-y-1">
      </div>
      <button id="mqtt-status-refresh" class="mt-4 w-full text-xs font-medium text-brand-600 hover:text-brand-700 flex items-center justify-center gap-1 border border-brand-100 rounded-xl py-2">${ICONS.refresh} Cek status</button>
    </div>
  </div>`;
}

