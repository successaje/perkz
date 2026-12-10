import qrcode from "qrcode-generator";

/** A QR code drawn as rounded SVG modules. Dark-on-light always, so scanners can read it. */
export function Qr({ value, size = 240, className }: { value: string; size?: number; className?: string }) {
  const qr = qrcode(0, "M");
  qr.addData(value);
  qr.make();
  const n = qr.getModuleCount();
  const quiet = 2;
  const total = n + quiet * 2;
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.isDark(r, c)) {
        cells.push(<rect key={`${r}-${c}`} x={c + quiet + 0.06} y={r + quiet + 0.06} width={0.88} height={0.88} rx={0.26} />);
      }
    }
  }
  return (
    <svg
      viewBox={`0 0 ${total} ${total}`}
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="QR code"
      shapeRendering="geometricPrecision"
    >
      <rect width={total} height={total} fill="#ffffff" rx={1.6} />
      <g fill="#0a0b0d">{cells}</g>
    </svg>
  );
}
