export default function ColorSwatch({ color, className = "" }: { color?: string; className?: string }) {
  if (!color || !/^#[0-9a-fA-F]{6}$/.test(color)) return null;
  return (
    <span
      role="img"
      aria-label={`درجة اللون ${color}`}
      title={`درجة اللون ${color}`}
      className={`inline-block size-4 shrink-0 rounded-full border border-black/15 ${className}`}
      style={{ backgroundColor: color }}
    />
  );
}
