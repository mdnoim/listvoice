type IconProps = { className?: string };

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export function MicIcon({ className = "size-6" }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor" />
      <path d="M4.5 11.5a7.5 7.5 0 0 0 15 0M12 19v2.5" />
    </svg>
  );
}

export function PlayIcon({ className = "size-5" }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M7 4.5v15l12-7.5z" fill="currentColor" />
    </svg>
  );
}

export function PauseIcon({ className = "size-5" }: IconProps) {
  return (
    <svg {...base} strokeWidth={4.5} className={className}>
      <path d="M8 5v14M16 5v14" />
    </svg>
  );
}

export function ReplayIcon({ className = "size-5" }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 4v5.5h5.5M4.6 14.5A8 8 0 1 0 5.5 7.6L4 9.5" />
    </svg>
  );
}

export function CheckIcon({ className = "size-6" }: IconProps) {
  return (
    <svg {...base} strokeWidth={3.4} className={className}>
      <path d="m4.5 12.5 5 5 10-11" />
    </svg>
  );
}

export function CrossIcon({ className = "size-6" }: IconProps) {
  return (
    <svg {...base} strokeWidth={3} className={className}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function PlusIcon({ className = "size-6" }: IconProps) {
  return (
    <svg {...base} strokeWidth={3} className={className}>
      <path d="M12 4v16M4 12h16" />
    </svg>
  );
}

export function MicOffIcon({ className = "size-6" }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M8.5 8.5V11a3.5 3.5 0 0 0 5.6 2.8M15.5 10V6a3.5 3.5 0 0 0-6.6-1.6M4.5 11.5a7.5 7.5 0 0 0 11.8 6.1M19.5 11.5a7.4 7.4 0 0 1-.6 2.9M12 19v2.5M3.5 3.5l17 17" />
    </svg>
  );
}

export function SendIcon({ className = "size-6" }: IconProps) {
  return (
    <svg {...base} strokeWidth={3} className={className}>
      <path d="M12 20V4.5M5 11l7-7 7 7" />
    </svg>
  );
}

export function SoundIcon({ off = false, className = "size-6" }: IconProps & { off?: boolean }) {
  return (
    <svg {...base} className={className}>
      <path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor" />
      {off ? <path d="m16 9.5 5 5M21 9.5l-5 5" /> : <path d="M16 9a4.2 4.2 0 0 1 0 6M18.8 6.5a8 8 0 0 1 0 11" />}
    </svg>
  );
}
