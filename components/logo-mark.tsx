/**
 * Owambe Polls mark: four voters standing on a shelf, drawn as a rising chart.
 * Recoloured from the reference art into the pink brand palette.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 512 512"
      className={className}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <g stroke="#fff0f6" strokeWidth="15" strokeLinejoin="round">
        {/* Tallest voter, far right */}
        <circle cx="434" cy="36" r="30" fill="#ffd9ea" />
        <rect x="393" y="74" width="85" height="44" rx="14" fill="#ff2e7e" />
        <rect x="408" y="138" width="58" height="329" rx="18" fill="#ff2e7e" />

        {/* Third voter */}
        <circle cx="314" cy="113" r="36" fill="#ffd9ea" />
        <rect x="270" y="160" width="85" height="48" rx="14" fill="#ff4f92" />
        <rect x="285" y="232" width="58" height="235" rx="18" fill="#ff4f92" />

        {/* Second voter */}
        <circle cx="198" cy="260" r="30" fill="#ffd9ea" />
        <rect x="155" y="303" width="85" height="47" rx="14" fill="#ff8fbf" />
        <rect x="166" y="373" width="61" height="94" rx="16" fill="#ff8fbf" />

        {/* Shortest voter */}
        <circle cx="81" cy="208" r="38" fill="#ffd9ea" />
        <rect x="40" y="250" width="82" height="60" rx="16" fill="#ffc2dd" />
        <rect x="45" y="330" width="70" height="137" rx="18" fill="#ffc2dd" />
      </g>

      {/* The shelf they stand on, drawn in front of the bars */}
      <rect x="10" y="452" width="492" height="46" rx="22" fill="#fff0f6" />
      <rect
        x="24"
        y="466"
        width="464"
        height="16"
        rx="8"
        fill="#150310"
        opacity="0.55"
      />
    </svg>
  );
}
