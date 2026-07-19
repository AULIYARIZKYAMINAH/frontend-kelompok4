/* ------------------------- USERS PAGE (admin) ------------------------- */
async function usersPage() {
  let users = [];
  try { users = await api('/api/v1/users'); } catch (e) {}

  const rows = users.map(u => `
    <tr class="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
      <td class="py-3 text-sm font-medium text-slate-700">${u.username}</td>
      <td class="py-3"><span class="text-[11px] font-semibold px-2 py-0.5 rounded-full ${u.role === 'admin' ? 'bg-brand-50 text-brand-600' : 'bg-slate-100 text-slate-500'}">${u.role}</span></td>
      <td class="py-3 text-right">
        <button data-edit-user="${u.id}" data-username="${u.username}" data-role="${u.role}" class="text-slate-400 hover:text-brand-600 p-1.5">${ICONS.edit}</button>
        <button data-delete-user="${u.id}" data-username="${u.username}" class="text-slate-400 hover:text-rose-600 p-1.5">${ICONS.trash}</button>
      </td>
    </tr>`).join('') || `<tr><td colspan="3" class="text-center text-slate-400 py-8 text-sm">Belum ada user lain</td></tr>`;

  return `
    <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="font-bold text-slate-800">Daftar User</h3>
        <button id="btn-add-user" class="bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5">${ICONS.plus} Tambah User</button>
      </div>
      <table class="w-full text-left">
        <thead><tr class="text-xs text-slate-400 border-b border-slate-100">
          <th class="pb-2 font-medium">Username</th><th class="pb-2 font-medium">Role</th><th class="pb-2 font-medium text-right">Aksi</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>

    <div id="user-modal" class="hidden fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl w-full max-w-md p-6 fade-in">
        <h3 id="user-modal-title" class="font-bold text-slate-800 mb-4">Tambah User</h3>
        <form id="user-form" class="flex flex-col gap-4">
          <input type="hidden" name="id">
          <div>
            <label class="text-xs font-semibold text-slate-500">Username</label>
            <input name="username" required class="mt-1 w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
          </div>
          <div>
            <label class="text-xs font-semibold text-slate-500">Password <span id="pw-hint" class="text-slate-300 font-normal"></span></label>
            <input name="password" type="password" class="mt-1 w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
          </div>
          <div>
            <label class="text-xs font-semibold text-slate-500">Role</label>
            <select name="role" class="mt-1 w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
              <option value="viewer">Viewer (read-only)</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div class="flex gap-3 mt-2">
            <button type="button" id="user-modal-cancel" class="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-500 hover:bg-slate-50">Batal</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold">Simpan</button>
          </div>
        </form>
      </div>
    </div>`;
}

