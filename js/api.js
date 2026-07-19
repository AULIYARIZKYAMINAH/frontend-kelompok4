/* ------------------------- API HELPERS ------------------------- */
async function api(path, opts = {}) {
  const headers = Object.assign({}, opts.headers || {});
  if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
  if (opts.body && !(opts.body instanceof URLSearchParams)) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(state.apiBase + path, {
    ...opts,
    headers,
    body: opts.body && !(opts.body instanceof URLSearchParams) ? JSON.stringify(opts.body) : opts.body,
  });
  if (res.status === 401) {
    logout();
    throw new Error('Sesi berakhir, silakan login lagi.');
  }
  let data = null;
  try { data = await res.json(); } catch (e) {}
  if (!res.ok) {
    const msg = (data && (data.detail || data.message)) || `Error ${res.status}`;
    throw new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
  }
  return data;
}

function saveSession(token, user) {
  state.token = token;
  state.user = user;
  localStorage.setItem('sems_token', token);
  localStorage.setItem('sems_user', JSON.stringify(user));
}

function logout() {
  state.token = null;
  state.user = null;
  localStorage.removeItem('sems_token');
  localStorage.removeItem('sems_user');
  if (state.ws) { try { state.ws.close(); } catch (e) {} state.ws = null; }
  if (state.pollTimer) clearInterval(state.pollTimer);
  render();
}

