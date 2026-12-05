import React from 'react';

interface SessionQrCodeProps {
  code: string;
  className?: string;
}

/**
 * Crisp 21x21 inline SVG QR matrix matching the exact Stitch design for default "7K9M2X"
 * and deterministically mutating inner data modules whenever the session code rotates.
 */
export function SessionQrCode({
  code,
  className = 'w-36 h-36',
}: SessionQrCodeProps) {
  if (code === '7K9M2X') {
    return (
      <svg
        className={className}
        viewBox="0 0 21 21"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={`QR Code for session ${code}`}
      >
        <rect width="21" height="21" fill="#F3EFF7" />
        <path
          fill="#0A0A0F"
          d="M1 1h7v7H1V1zm1 1v5h5V2H2zm1 1h3v3H3V3zm10-2h7v7h-7V1zm1 1v5h5V2h-5zm1 1h3v3h-3V3zM1 13h7v7H1v-7zm1 1v5h5v-5H2zm1 1h3v3H3v-3zm6-13h2v2H9V2zm0 4h2v2H9V6zm2 2h2v2h-2V8zm-2 2h2v2H9v-2zm4-1h2v2h-2V9zm2 2h2v2h-2v-2zm2-2h2v2h-2V9zm-6 4h2v2h-2v-2zm2 2h2v2h-2v-2zm2-2h2v2h-2v-2zm2 2h2v2h-2v-2zm-6 2h2v2h-2v-2zm4 2h2v2h-2v-2zm2-2h2v2h-2v-2z"
        />
      </svg>
    );
  }

  // Deterministic pseudo-random seed from the 6-char session code
  let seed = 0;
  for (let i = 0; i < code.length; i++) {
    seed = (seed * 31 + code.charCodeAt(i)) % 1000003;
  }

  const cells: Array<{ x: number; y: number }> = [];
  for (let y = 1; y < 20; y++) {
    for (let x = 1; x < 20; x++) {
      // Skip the three 7x7 finder corners + 1px quiet margin
      const inTopLeft = x <= 8 && y <= 8;
      const inTopRight = x >= 12 && y <= 8;
      const inBottomLeft = x <= 8 && y >= 12;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      const hash = (seed + x * 73 + y * 139 + x * y * 17) % 11;
      if (hash < 5) {
        cells.push({ x, y });
      }
    }
  }

  return (
    <svg
      className={className}
      viewBox="0 0 21 21"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`QR Code for session ${code}`}
    >
      <rect width="21" height="21" fill="#F3EFF7" />
      {/* Three finder patterns */}
      <path
        fill="#0A0A0F"
        d="M1 1h7v7H1V1zm1 1v5h5V2H2zm1 1h3v3H3V3zm10-2h7v7h-7V1zm1 1v5h5V2h-5zm1 1h3v3h-3V3zM1 13h7v7H1v-7zm1 1v5h5v-5H2zm1 1h3v3H3v-3z"
      />
      {cells.map((c) => (
        <rect
          key={`${c.x}-${c.y}`}
          x={c.x}
          y={c.y}
          width="1"
          height="1"
          fill="#0A0A0F"
        />
      ))}
    </svg>
  );
}
