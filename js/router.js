/* ------------------------- ROOT RENDER ------------------------- */
function render() {
  const app = document.getElementById('app');
  if (!state.token) {
    app.innerHTML = loginPage();
    bindLoginEvents();
    return;
  }
  app.innerHTML = shell(`<div id="page-content" class="fade-in">${loadingBlock()}</div>`);
  bindShellEvents();
  loadPage();
}

function loadingBlock() {
  return `<div class="flex items-center justify-center py-24 text-slate-400 gap-2">
    <span class="spin">${ICONS.refresh}</span> Memuat data...
  </div>`;
}

function bindShellEvents() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => { state.page = btn.dataset.nav; render(); });
  });
  document.getElementById('logout-btn')?.addEventListener('click', () => {
    if (confirm('Yakin ingin keluar?')) logout();
  });
}

async function loadPage() {
  const el = document.getElementById('page-content');
  try {
    let html = '';
    if (state.page === 'dashboard') html = await dashboardPage();
    else if (state.page === 'sensor') html = await sensorPage();
    else if (state.page === 'devices' && isAdmin()) html = await devicesPage();
    else if (state.page === 'aktuator') html = await aktuatorPage();
    else if (state.page === 'history') html = await historyPage();
    else if (state.page === 'log') html = await logPage();
    else if (state.page === 'users' && isAdmin()) html = await usersPage();
    else if (state.page === 'mqtt' && isAdmin()) html = await mqttPage();
    else html = `<div class="text-slate-400">Halaman tidak ditemukan.</div>`;
    el.innerHTML = html;
    bindPageEvents();
  } catch (e) {
    el.innerHTML = `<div class="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-4 text-sm">${e.message}</div>`;
  }
  connectLive();
}

