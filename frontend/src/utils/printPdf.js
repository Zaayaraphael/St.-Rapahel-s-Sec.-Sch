/**
 * Fetches a PDF blob and triggers the browser print dialog in the same tab.
 * Shows the PDF in a full-screen overlay iframe, then calls window.print().
 * A "Print" button in the overlay triggers the actual print dialog.
 */
export const printPdf = async (fetchFn, filename = 'document.pdf') => {
  const response = await fetchFn();
  const blob = new Blob([response.data], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);

  // Create overlay
  const overlay = document.createElement('div');
  overlay.id = '__pdf_print_overlay__';
  overlay.style.cssText = `
    position:fixed;inset:0;z-index:9999;background:#525659;
    display:flex;flex-direction:column;
  `;

  // Toolbar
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

  // iframe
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
