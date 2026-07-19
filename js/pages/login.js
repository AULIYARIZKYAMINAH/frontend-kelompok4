/* ------------------------- LOGIN PAGE ------------------------- */
function loginPage() {
  return `
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 p-6">
    <div class="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden grid md:grid-cols-2">
      <div class="hidden md:flex flex-col justify-between bg-brand-700 text-white p-10 relative overflow-hidden">
        <div class="absolute -right-16 -bottom-16 w-64 h-64 bg-brand-500/40 rounded-full"></div>
        <div class="absolute -left-10 top-10 w-32 h-32 bg-brand-400/30 rounded-full"></div>
        <div class="relative z-10">
          <div class="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center mb-6">${ICONS.bolt}</div>
          <h2 class="text-2xl font-extrabold leading-snug">Smart Energy<br>Monitoring System</h2>
          <p class="text-brand-100 mt-3 text-sm leading-relaxed">Pantau suhu, kelembaban, arus, dan daya perangkat ESP32 kamu secara real-time lengkap dengan kontrol relay/kipas jarak jauh via MQTT.</p>
        </div>
        <div class="relative z-10 text-xs text-brand-200">Powered by ESP32 · MQTT · FastAPI</div>
      </div>
      <div class="p-10 flex flex-col justify-center">
        <h3 class="text-2xl font-bold text-slate-800 mb-1">Selamat datang</h3>
        <p class="text-slate-400 text-sm mb-6">Masuk untuk mengakses dashboard monitoring.</p>
        <form id="login-form" class="flex flex-col gap-4">
          <div>
            <label class="text-xs font-semibold text-slate-500">Username</label>
            <input name="username" required class="mt-1 w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" placeholder="admin">
          </div>
          <div>
            <label class="text-xs font-semibold text-slate-500">Password</label>
            <input name="password" type="password" required class="mt-1 w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" placeholder="••••••••">
          </div>
          <button id="login-submit" type="submit" class="mt-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl py-2.5 text-sm transition flex items-center justify-center gap-2">
            Masuk
          </button>
          <div id="login-error" class="text-rose-600 text-xs hidden"></div>
        </form>
      </div>
    </div>
  </div>`;
}

function bindLoginEvents() {
  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);

    const errEl = document.getElementById('login-error');
    errEl.classList.add('hidden');
    const btn = document.getElementById('login-submit');
    btn.disabled = true; btn.textContent = 'Memproses...';

    try {
      const body = new URLSearchParams();
      body.set('username', fd.get('username'));
      body.set('password', fd.get('password'));
      const tokenRes = await api('/api/v1/auth/login', { method: 'POST', body });
      state.token = tokenRes.access_token;
      const me = await api('/api/v1/auth/me');
      saveSession(tokenRes.access_token, me);
      toast(`Selamat datang, ${me.username}!`, 'success');
      render();
    } catch (err) {
      errEl.textContent = err.message || 'Login gagal';
      errEl.classList.remove('hidden');
      btn.disabled = false; btn.textContent = 'Masuk';
    }
  });
}

