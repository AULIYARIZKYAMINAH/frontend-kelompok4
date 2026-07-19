/* ------------------------- LAYOUT SHELL ------------------------- */
const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: ICONS.home },
  { key: 'sensor', label: 'Sensor', icon: ICONS.thermo },
  { key: 'aktuator', label: 'Aktuator', icon: ICONS.fan },
  { key: 'history', label: 'Grafik & History', icon: ICONS.chart },
  { key: 'log', label: 'Log Aktivitas', icon: ICONS.list },
];
const ADMIN_NAV_ITEMS = [
  { key: 'devices', label: 'Manajemen Device', icon: ICONS.cpu },
  { key: 'users', label: 'Manajemen User', icon: ICONS.users },
  { key: 'mqtt', label: 'Manajemen MQTT', icon: ICONS.server },
];

function isAdmin() { return state.user && state.user.role === 'admin'; }

function shell(contentHtml) {
  const nowStr = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  const navHtml = (items) => items.map(item => `
    <button data-nav="${item.key}" class="nav-btn w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition
      ${state.page === item.key ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30' : 'text-slate-500 hover:bg-slate-100'}">
      <span class="${state.page === item.key ? 'text-white' : 'text-slate-400'}">${item.icon}</span>
      ${item.label}
    </button>`).join('');

  return `
  <div class="flex min-h-screen">
    <!-- Sidebar -->
    <aside class="w-64 shrink-0 bg-white border-r border-slate-200 flex flex-col p-5 fixed h-screen">
      <div class="flex items-center gap-3 mb-8 px-1">
        <div class="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center text-white">${ICONS.bolt}</div>
        <div>
          <div class="font-extrabold text-slate-800 leading-4 text-[15px]">SEMS</div>
          <div class="text-[11px] text-slate-400 leading-tight">Smart Energy<br>Monitoring System</div>
        </div>
      </div>
      <nav class="flex flex-col gap-1">${navHtml(NAV_ITEMS)}</nav>
      ${isAdmin() ? `
        <div class="mt-6 mb-2 px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Admin</div>
        <nav class="flex flex-col gap-1">${navHtml(ADMIN_NAV_ITEMS)}</nav>
      ` : ''}
      <div class="mt-auto pt-4 border-t border-slate-100">
        <div class="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-slate-50 cursor-pointer" id="user-menu-btn">
          <div class="w-9 h-9 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-sm">
            ${(state.user?.username || '?').slice(0,2).toUpperCase()}
          </div>
          <div class="flex-1 min-w-0">
            <div class="text-sm font-semibold text-slate-700 truncate">${state.user?.username || ''}</div>
            <div class="text-[11px] text-slate-400 capitalize">${state.user?.role || ''}</div>
          </div>
          <button id="logout-btn" class="text-slate-400 hover:text-rose-600" title="Keluar">${ICONS.logout}</button>
        </div>
      </div>
    </aside>

    <!-- Main -->
    <div class="flex-1 ml-64 flex flex-col">
      <!-- Topbar -->
      <header class="sticky top-0 z-20 bg-slate-50/80 backdrop-blur border-b border-slate-200 px-8 py-4 flex items-center justify-between">
        <div>
          <h1 class="text-xl font-bold text-slate-800">${pageTitle()}</h1>
          <p class="text-sm text-slate-400">${pageSubtitle()}</p>
        </div>
        <div class="flex items-center gap-5">
          <div class="hidden md:flex items-center gap-2 text-xs text-slate-400">
            <span>${nowStr}</span><span>•</span><span>${timeStr}</span>
          </div>
          <div id="conn-badge" class="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-400">
            ${ICONS.wifi} <span>Menghubungkan...</span>
          </div>
        </div>
      </header>
      <main class="p-8 flex-1">${contentHtml}</main>
      <footer class="px-8 py-4 text-center text-xs text-slate-400 border-t border-slate-200">
        © 2026 Smart Energy Monitoring System · Powered by <b>ESP32</b> · <b>MQTT</b> · <b>FastAPI</b>
      </footer>
    </div>
  </div>`;
}

function pageTitle() {
  const map = { dashboard: 'Dashboard', sensor: 'Data Sensor', devices: 'Manajemen Device', aktuator: 'Kontrol Aktuator', history: 'Grafik & History', log: 'Log Aktivitas', users: 'Manajemen User', mqtt: 'Manajemen MQTT' };
  return map[state.page] || 'Dashboard';
}
function pageSubtitle() {
  const map = {
    dashboard: 'Monitoring energi ESP32 secara real-time.',
    sensor: 'Detail sensor yang terpasang pada perangkat ESP32.',
    devices: 'Pantau device & komponen (sensor/aktuator) — online/offline, khusus admin.',
    aktuator: 'Kendalikan relay/kipas dan mode operasi perangkat.',
    history: 'Grafik tren sensor dari waktu ke waktu, dengan filter tanggal.',
    log: 'Riwayat aktivitas sistem: login, kontrol, dan perubahan konfigurasi.',
    users: 'Kelola akun admin & viewer yang bisa mengakses dashboard ini.',
    mqtt: 'Atur koneksi broker MQTT tanpa perlu edit backend.',
  };
  return map[state.page] || '';
}

