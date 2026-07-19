/* ------------------------- LIVE DATA (WS + polling fallback) ------------------------- */
function connectLive() {
  const badge = document.getElementById('conn-badge');
  const setBadge = (connected) => {
    if (!badge) return;
    badge.className = `flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${connected ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`;
    badge.innerHTML = `${ICONS.wifi} <span>${connected ? 'Live' : 'Menghubungkan...'}</span>`;
  };

  if (state.ws) { try { state.ws.close(); } catch (e) {} state.ws = null; }
  if (state.pollTimer) clearInterval(state.pollTimer);

  try {
    const wsBase = state.apiBase.replace(/^http/, 'ws');
    const ws = new WebSocket(`${wsBase}/api/v1/sensors/ws/live?token=${encodeURIComponent(state.token)}`);
    ws.onopen = () => setBadge(true);
    ws.onclose = () => { setBadge(false); startPolling(); };
    ws.onerror = () => setBadge(false);
    ws.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data);
        state.latest = data;
        onLiveUpdate();
      } catch (e) {}
    };
    state.ws = ws;
  } catch (e) {
    startPolling();
  }

  function startPolling() {
    if (state.pollTimer) return;
    state.pollTimer = setInterval(async () => {
      try {
        state.latest = await api('/api/v1/sensors/latest');
        onLiveUpdate();
        setBadge(true);
      } catch (e) { setBadge(false); }
    }, 5000);
  }
}

function onLiveUpdate() {
  if (state.page === 'dashboard') updateDashboardLive();
  if (state.page === 'aktuator') updateAktuatorLive();
}

