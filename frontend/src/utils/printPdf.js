/**
 * Fetches a PDF blob and handles printing/viewing.
 *
 * Desktop: shows a full-screen overlay with an iframe + Print button.
 * Mobile:  downloads the file directly so the device's native PDF viewer
 *          opens it (where the user can print/share from there).
 */

export const isMobileDevice = () =>
  /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i.test(navigator.userAgent) ||
  (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));

/**
 * For components that use window.open() + printWindow.print() pattern.
 * On mobile: downloads the file. On desktop: opens in new tab for printing.
 */
export const openOrDownloadPdf = (blob, filename = 'document.pdf') => {
  const url = URL.createObjectURL(blob);
  if (isMobileDevice()) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  } else {
    const win = window.open(url);
    if (win) {
      win.onload = () => { win.focus(); win.print(); };
    }
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
};

export const printPdf = async (fetchFn, filename = 'document.pdf') => {
  const response = await fetchFn();
  const blob = new Blob([response.data], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);

  // ── Mobile: just trigger a download / open in native viewer ──────────
  if (isMobileDevice()) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    // Revoke after a short delay to allow the download to start
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    return;
  }

  // ── Desktop: overlay with iframe + Print button ───────────────────────
  const overlay = document.createElement('div');
  overlay.id = '__pdf_print_overlay__';
  overlay.style.cssText = `
    position:fixed;inset:0;z-index:9999;background:#525659;
    display:flex;flex-direction:column;
  `;

  const toolbar = document.createElement('div');
  toolbar.style.cssText = `
    display:flex;align-items:center;gap:12px;padding:8px 16px;
    background:#3c3f41;color:#fff;flex-shrink:0;
  `;
  toolbar.innerHTML = `
    <span style="font-size:14px;font-weight:600;flex:1">${filename}</span>
    <button id="__pdf_print_btn__" style="
      padding:6px 18px;background:#1a73e8;color:#fff;border:none;
      border-radius:4px;font-size:13px;font-weight:600;cursor:pointer;
    ">🖨 Print</button>
    <button id="__pdf_close_btn__" style="
      padding:6px 14px;background:#555;color:#fff;border:none;
      border-radius:4px;font-size:13px;cursor:pointer;
    ">✕ Close</button>
  `;

  const iframe = document.createElement('iframe');
  iframe.src = url;
  iframe.style.cssText = 'flex:1;border:none;width:100%;';

  overlay.appendChild(toolbar);
  overlay.appendChild(iframe);
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';

  const cleanup = () => {
    document.body.removeChild(overlay);
    document.body.style.overflow = '';
    URL.revokeObjectURL(url);
  };

  document.getElementById('__pdf_close_btn__').onclick = cleanup;

  document.getElementById('__pdf_print_btn__').onclick = () => {
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
  };
};
