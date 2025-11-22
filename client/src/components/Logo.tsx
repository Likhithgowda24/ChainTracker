interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

export function Logo({ size = "md", showText = true }: LogoProps) {
  const sizeMap = {
    sm: { icon: 24, text: "text-lg" },
    md: { icon: 32, text: "text-xl" },
    lg: { icon: 64, text: "text-3xl" },
  };

  const config = sizeMap[size];

  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <svg
          width={config.icon}
          height={config.icon}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-sm"
        >
          {/* Background circle with gradient */}
          <defs>
            <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{ stopColor: "var(--color-primary, #9333ea)", stopOpacity: 1 }} />
              <stop offset="100%" style={{ stopColor: "var(--color-accent, #f59e0b)", stopOpacity: 1 }} />
            </linearGradient>
          </defs>

          {/* Outer circle background */}
          <circle cx="32" cy="32" r="30" fill="url(#logoGrad)" opacity="0.1" />

          {/* Chain link 1 - top left */}
          <rect x="10" y="12" width="12" height="12" rx="2" fill="url(#logoGrad)" opacity="0.8" />
          <rect x="12" y="14" width="8" height="8" rx="1" fill="white" opacity="0.3" />

          {/* Chain link 2 - middle */}
          <rect x="26" y="26" width="12" height="12" rx="2" fill="url(#logoGrad)" />
          <rect x="28" y="28" width="8" height="8" rx="1" fill="white" opacity="0.4" />

          {/* Chain link 3 - bottom right */}
          <rect x="42" y="40" width="12" height="12" rx="2" fill="url(#logoGrad)" opacity="0.8" />
          <rect x="44" y="42" width="8" height="8" rx="1" fill="white" opacity="0.3" />

          {/* Connecting lines (chain) */}
          <path d="M 22 18 Q 28 22 26 26" stroke="url(#logoGrad)" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M 38 32 Q 42 36 42 40" stroke="url(#logoGrad)" strokeWidth="2" fill="none" strokeLinecap="round" />

          {/* Tracking dot/arrow animation circle */}
          <circle cx="32" cy="32" r="5" fill="none" stroke="url(#logoGrad)" strokeWidth="1.5" opacity="0.5" />
          <circle cx="32" cy="32" r="2.5" fill="url(#logoGrad)" />

          {/* Location/tracking marker */}
          <path
            d="M 32 24 L 35 30 L 32 32 L 29 30 Z"
            fill="white"
            opacity="0.9"
          />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col">
          <span className={`font-bold bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent ${config.text}`}>
            Supply Chain
          </span>
          <span className={`font-semibold bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent text-xs tracking-wider`}>
            TRACKER
          </span>
        </div>
      )}
    </div>
  );
}
