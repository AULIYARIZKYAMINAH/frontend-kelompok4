/* ------------------------- PAGE EVENT BINDINGS ------------------------- */
function bindPageEvents() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => { state.page = btn.dataset.nav; render(); });
  });

  // Sensor page
  document.getElementById('sensor-refresh')?.addEventListener('click', loadPage);
  document.getElementById('log-refresh')?.addEventListener('click', loadPage);

  // History / chart page
  document.getElementById('history-filter-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    state.historyFilter.start = fd.get('start') || '';
    state.historyFilter.end = fd.get('end') || '';
    state.historyFilter.metric = fd.get('metric') || 'power';
    loadPage();
  });
  if (state.page === 'history') {
    (async () => {
      try {
        const params = new URLSearchParams();
        const f = state.historyFilter;
        if (f.start) params.set('start', f.start);
        if (f.end) params.set('end', f.end);
        params.set('limit', f.limit);
        const rows = (await api(`/api/v1/sensors/history?${params.toString()}`)).slice().reverse();
        renderHistoryChart(rows);
      } catch (e) {}
    })();
  }

  // Aktuator
  document.getElementById('btn-relay-on')?.addEventListener('click', () => controlRelay('ON'));
  document.getElementById('btn-relay-off')?.addEventListener('click', () => controlRelay('OFF'));
  document.getElementById('btn-mode-auto')?.addEventListener('click', () => controlMode('AUTO'));
  document.getElementById('btn-mode-manual')?.addEventListener('click', () => controlMode('MANUAL'));

  // Devices (read-only, admin)
  document.getElementById('devices-refresh')?.addEventListener('click', loadPage);

  // Users
  document.getElementById('btn-add-user')?.addEventListener('click', () => openUserModal());
  document.querySelectorAll('[data-edit-user]').forEach(btn => {
    btn.addEventListener('click', () => openUserModal({ id: btn.dataset.editUser, username: btn.dataset.username, role: btn.dataset.role }));
  });
  document.querySelectorAll('[data-delete-user]').forEach(btn => {
    btn.addEventListener('click', () => deleteUser(btn.dataset.deleteUser, btn.dataset.username));
  });
  document.getElementById('user-modal-cancel')?.addEventListener('click', closeUserModal);
  document.getElementById('user-form')?.addEventListener('submit', submitUserForm);

  // MQTT
  document.getElementById('mqtt-form')?.addEventListener('submit', submitMqttForm);
  document.getElementById('mqtt-status-refresh')?.addEventListener('click', loadPage);
}

async function controlRelay(cmd) {
  try {
    await api('/api/v1/control/relay', { method: 'POST', body: { command: cmd } });
    toast(`Perintah ${cmd} berhasil dikirim`, 'success');
    loadPage();
  } catch (e) { toast(e.message, 'error'); }
}
async function controlMode(mode) {
  try {
    await api('/api/v1/control/mode', { method: 'POST', body: { mode } });
    toast(`Mode diubah ke ${mode}`, 'success');
    loadPage();
  } catch (e) { toast(e.message, 'error'); }
}

function openUserModal(user) {
  const modal = document.getElementById('user-modal');
  const form = document.getElementById('user-form');
  form.reset();
  form.id.value = user?.id || '';
  form.username.value = user?.username || '';
  form.role.value = user?.role || 'viewer';
  document.getElementById('user-modal-title').textContent = user ? 'Edit User' : 'Tambah User';
  document.getElementById('pw-hint').textContent = user ? '(kosongkan jika tidak diganti)' : '';
  form.password.required = !user;
  modal.classList.remove('hidden');
}
function closeUserModal() { document.getElementById('user-modal').classList.add('hidden'); }

async function submitUserForm(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const id = fd.get('id');
  const body = { username: fd.get('username'), role: fd.get('role') };
  if (fd.get('password')) body.password = fd.get('password');
  try {
    if (id) {
      await api(`/api/v1/users/${id}`, { method: 'PUT', body });
      toast('User berhasil diperbarui', 'success');
    } else {
      await api('/api/v1/users', { method: 'POST', body });
      toast('User berhasil ditambahkan', 'success');
    }
    closeUserModal();
    loadPage();
  } catch (e) { toast(e.message, 'error'); }
}

async function deleteUser(id, username) {
  if (!confirm(`Hapus user "${username}"?`)) return;
  try {
    await api(`/api/v1/users/${id}`, { method: 'DELETE' });
    toast('User berhasil dihapus', 'success');
    loadPage();
  } catch (e) { toast(e.message, 'error'); }
}

async function submitMqttForm(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const body = {
    broker: fd.get('broker'),
    port: parseInt(fd.get('port'), 10),
    username: fd.get('username') || null,
    client_id: fd.get('client_id') || null,
    topic_telemetry: fd.get('topic_telemetry') || null,
    topic_control: fd.get('topic_control') || null,
    use_tls: fd.get('use_tls') === 'true',
  };
  if (fd.get('password')) body.password = fd.get('password');

  const btn = document.getElementById('mqtt-save-btn');
  const statusEl = document.getElementById('mqtt-save-status');
  btn.disabled = true; btn.textContent = 'Menyambungkan...';
  statusEl.textContent = '';
  try {
    await api('/api/v1/mqtt-config', { method: 'PUT', body });
    toast('Konfigurasi MQTT disimpan & backend tersambung ke broker baru', 'success');
    loadPage();
  } catch (e) {
    statusEl.textContent = e.message;
    statusEl.className = 'text-xs text-rose-600';
    toast(e.message, 'error');
  } finally {
    btn.disabled = false; btn.textContent = 'Simpan & Sambungkan Ulang';
  }
}

