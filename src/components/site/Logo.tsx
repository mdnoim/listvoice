export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="9 11 46 41" className={className} fill="currentColor" aria-hidden>
      <rect x="9" y="27" width="6" height="11" rx="3" />
      <rect x="19" y="19" width="6" height="33" rx="3" />
      <rect x="29" y="11" width="6" height="25" rx="3" />
      <rect x="39" y="19" width="6" height="33" rx="3" />
      <rect x="49" y="27" width="6" height="11" rx="3" />
    </svg>
  );
}
