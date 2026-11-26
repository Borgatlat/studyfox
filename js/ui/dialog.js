// Dialog: a native <dialog> opened with showModal(), so focus stays inside it and Escape closes it.
// Backdrop fades 150 ms, the panel fades and scales .98 to 1 over 200 ms (css/redesign.css).
// Focus returns to whatever opened it.
const X = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

/** Opens a dialog. Returns { el (the body element), close }. */
export function openDialog({ title, body, cls = '', onClose } = {}) {
  const back = document.activeElement;
  const d = document.createElement('dialog');
  d.className = `sf-dialog ${cls}`;
  const id = 'dlg' + Math.random().toString(36).slice(2, 8);
  d.setAttribute('aria-labelledby', id);
  d.innerHTML = `<div class="sf-dialog-head"><h2 id="${id}">${title}</h2><button type="button" class="sf-dialog-x" aria-label="Close">${X}</button></div><div class="sf-dialog-body">${body}</div>`;
  document.body.appendChild(d);
  let closed = false;
  const close = () => {
    if (closed) return; closed = true;
    if (d.open) d.close();
    d.remove();
    onClose?.();
    if (back && back.isConnected) back.focus?.();
  };
  d.addEventListener('close', close);
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.sf-dialog-x')) close(); });
  d.showModal();
  return { el: d.querySelector('.sf-dialog-body'), dialog: d, close };
}
