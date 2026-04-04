/**
 * PDF utility — works on both desktop and mobile.
 *
 * Strategy:
 * - Fetch the PDF blob with auth headers
 * - Create a blob URL
 * - On mobile: navigate the current tab to the blob URL
 *   (mobile browsers open blob PDFs natively — user can share/print from there)
 * - On desktop: show overlay iframe with Print button
 */

export const isMobileDevice = () =>
  /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i.test(navigator.userAgent) ||
  (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));

/**
 * Used by components that previously called window.open(blobUrl).
 * On mobile: navigates to the blob URL (opens native PDF viewer).
 * On desktop: opens in new tab + triggers print.
 */
export const openOrDownloadPdf = (blob, filename = 'document.pdf') => {
  const url = URL.createObjectURL(blob);

  if (isMobileDevice()) {
    // Navigate current tab — mobile browsers open PDFs natively
    window.location.href = url;
    // Note: blob URL stays valid until page unloads
  } else {
    const win = window.open(url);
    if (win) {
      win.onload = () => { win.focus(); win.print(); };
    }
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
};

/**
 * Used by printPdf() overlay components (ResultSheet, CASheet, Broadsheet).
 * On mobile: navigates to blob URL.
 * On desktop: shows full-screen overlay with iframe + Print button.
 */
export const printPdf = async (fetchFn, filename = 'document.pdf') => {
  const response = await fetchFn();
  const blob = new Blob([response.data], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);

  if (isMobileDevice()) {
    window.location.href = url;
    return;
  }

  // Desktop overlay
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
