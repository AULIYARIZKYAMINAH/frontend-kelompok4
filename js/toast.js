/* ------------------------- TOAST ------------------------- */
function toast(msg, type = 'info') {
  const colors = {
    info: 'bg-slate-800', success: 'bg-emerald-600', error: 'bg-rose-600', warning: 'bg-amber-500'
  };
  const el = document.createElement('div');
  el.className = `fixed top-4 right-4 z-[9999] ${colors[type]} text-white text-sm px-4 py-3 rounded-xl shadow-lg fade-in max-w-sm`;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(() => el.remove(), 300); }, 3500);
}

