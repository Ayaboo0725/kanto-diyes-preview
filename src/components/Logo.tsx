type Props = { className?: string; compact?: boolean }

/** Typographic wordmark: KANTO + an ember "10" coin (Kanto 10 = Kanto Diyes). */
export default function Logo({ className = '', compact }: Props) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className="display text-[1.65rem] leading-none tracking-wide">Kanto</span>
      <span
        aria-hidden="true"
        className="grid h-8 w-8 place-items-center rounded-full font-display text-[0.95rem] font-black text-char"
        style={{ background: 'radial-gradient(circle at 50% 65%, #ffb347, #ff5a1f 55%, #a3240c)' }}
      >
        10
      </span>
      {!compact && <span className="sr-only">Kanto Diyes</span>}
    </span>
  )
}
