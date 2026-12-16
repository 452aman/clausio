/** Clausio mark: a "C" with a citation dot in its opening (every answer points to its clause). */
export default function Logo({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="10" fill="#17120e" />
      <path d="M20.6 10.9A7 7 0 1 0 20.6 21.1" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="22" cy="16" r="2.3" fill="#fff" />
    </svg>
  )
}
