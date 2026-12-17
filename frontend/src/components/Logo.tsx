/** Clausio mark: a "C" with a citation dot in its opening (every answer points to its clause). */
export default function Logo({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <defs><linearGradient id="clg" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse"><stop stopColor="#2f3fe0" /><stop offset=".55" stopColor="#2563eb" /><stop offset="1" stopColor="#14b8a6" /></linearGradient></defs>
      <rect width="32" height="32" rx="10" fill="url(#clg)" />
      <path d="M20.6 10.9A7 7 0 1 0 20.6 21.1" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="22" cy="16" r="2.3" fill="#fff" />
    </svg>
  )
}
