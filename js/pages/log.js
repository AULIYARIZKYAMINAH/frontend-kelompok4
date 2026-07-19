/* ------------------------- LOG PAGE ------------------------- */
async function logPage() {
  let logs = [];
  try { logs = await api('/api/v1/logs?limit=200'); } catch (e) {}

  const levelBadge = (lvl) => {
    const map = {
      SUCCESS: 'bg-emerald-50 text-emerald-600',
      INFO: 'bg-brand-50 text-brand-600',
      WARNING: 'bg-amber-50 text-amber-600',
      ERROR: 'bg-rose-50 text-rose-600',
    };
    return `<span class="text-[11px] font-semibold px-2 py-0.5 rounded-full ${map[lvl] || 'bg-slate-100 text-slate-500'}">${lvl}</span>`;
  };

  const rows = logs.map(l => `
    <tr class="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
      <td class="py-3 text-xs text-slate-400 whitespace-nowrap">${fmtTime(l.created_at)}</td>
      <td class="py-3 text-sm font-medium text-slate-700">${l.actor || 'system'}</td>
      <td class="py-3 text-sm text-slate-600 font-mono text-xs">${l.action}</td>
      <td class="py-3">${levelBadge(l.level)}</td>
      <td class="py-3 text-sm text-slate-500">${l.detail || '-'}</td>
    </tr>`).join('') || `<tr><td colspan="5" class="text-center text-slate-400 py-8 text-sm">Belum ada log aktivitas</td></tr>`;

  return `
    <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="font-bold text-slate-800">Riwayat Aktivitas Sistem</h3>
        <button id="log-refresh" class="text-xs font-medium text-brand-600 hover:text-brand-700 flex items-center gap-1">${ICONS.refresh} Refresh</button>
      </div>
      <div class="overflow-x-auto max-h-[600px] overflow-y-auto">
        <table class="w-full text-left">
          <thead class="sticky top-0 bg-white"><tr class="text-xs text-slate-400 border-b border-slate-100">
            <th class="pb-2 font-medium">Waktu</th><th class="pb-2 font-medium">Actor</th><th class="pb-2 font-medium">Aksi</th>
            <th class="pb-2 font-medium">Level</th><th class="pb-2 font-medium">Detail</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>`;
}

