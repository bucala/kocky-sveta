import React, { useMemo } from 'react';
import qrcode from 'qrcode-generator';

// QR kód ako SVG. Vždy čierny na bielom s okrajom, aby ho foťák prečítal v každom skine.
export function QrCode({ text, label }) {
  const { path, size } = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    const n = qr.getModuleCount();
    let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c + 4} ${r + 4}h1v1h-1z`;
    return { path: d, size: n + 8 };
  }, [text]);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} shapeRendering="crispEdges"
      className="mx-auto rounded-sm" style={{ width: 'min(60vw, 14rem)', height: 'auto', display: 'block' }}>
      <rect width={size} height={size} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  );
}
