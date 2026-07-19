/* ------------------------- HELPERS ------------------------- */
function fmtTime(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleString('id-ID', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' });
}
function statusBadge(status) {
  const map = {
    NORMAL: 'bg-brand-50 text-brand-600', COOLING: 'bg-sky-50 text-sky-600', ERROR: 'bg-rose-50 text-rose-600',
    ON: 'bg-emerald-50 text-emerald-600', OFF: 'bg-slate-100 text-slate-500',
  };
  return `<span class="text-[11px] font-semibold px-2.5 py-1 rounded-full ${map[status] || 'bg-slate-100 text-slate-500'}">${status}</span>`;
}

