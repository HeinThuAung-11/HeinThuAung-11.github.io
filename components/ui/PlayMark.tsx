/** The Google Play triangle, drawn small. */
export function PlayMark({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path fill="#00d3ff" d="M3.6 1.8c-.3.3-.4.7-.4 1.2v18c0 .5.1.9.4 1.2L13.4 12z" />
      <path fill="#00f076" d="M16.8 8.6 5.3 1.9c-.7-.4-1.3-.4-1.7-.1L13.4 12z" />
      <path fill="#ff3a44" d="m13.4 12-9.8 10.2c.4.3 1 .3 1.7-.1l11.5-6.7z" />
      <path fill="#ffc900" d="m20.6 10.8-3.8-2.2-3.4 3.4 3.4 3.4 3.8-2.2c1.1-.7 1.1-1.7 0-2.4z" />
    </svg>
  );
}
