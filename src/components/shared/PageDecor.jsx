import Sprig from '../hero/Sprig'

/**
 * Subtle depth-of-field botanical leaf sprigs peeking from the viewport edges,
 * matching the hero's organic framing in the JoysStay reference design.
 */
export function EdgeSprig({
  side = 'left',
  className = '',
  angle,
  size = 1.15,
  opacity = 0.88,
}) {
  const isLeft = side === 'left'
  const resolvedAngle = angle ?? (isLeft ? 28 : 158)

  return (
    <svg
      viewBox="0 0 180 180"
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-visible ${className}`}
      style={{ opacity }}
    >
      <Sprig
        x={isLeft ? -14 : 194}
        y={isLeft ? 58 : 74}
        angle={resolvedAngle}
        size={size}
      />
    </svg>
  )
}

/**
 * Crisp minimal botanical leaf line-art watermark.
 */
export function LeafWatermark({ className = '' }) {
  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M36 184C68 118 118 72 188 34C178 106 134 162 56 182Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M36 184C88 134 132 90 188 34"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M92 128L96 92M126 98L128 68M104 146L138 140M136 116L164 110"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
    </svg>
  )
}

/**
 * Minimal architectural dotted arc connecting sections visually.
 */
export function SubtleCurveAccent({ className = '' }) {
  return (
    <svg
      viewBox="0 0 420 120"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M10 96C110 18 250 14 410 74"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="5 8"
        strokeLinecap="round"
      />
      <circle cx="10" cy="96" r="3" fill="currentColor" />
      <circle cx="410" cy="74" r="3" fill="currentColor" />
    </svg>
  )
}

/**
 * Clean minimal 4x4 architectural dot grid tucked behind section corners.
 */
export function DotGrid({ className = '', cols = 5, rows = 4 }) {
  const dots = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      dots.push(
        <circle
          key={`${r}-${c}`}
          cx={c * 18 + 6}
          cy={r * 18 + 6}
          r="2.4"
          fill="currentColor"
        />,
      )
    }
  }

  return (
    <svg
      viewBox={`0 0 ${cols * 18} ${rows * 18}`}
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      {dots}
    </svg>
  )
}

/**
 * Refined champagne-gold diamond hairline divider between content bands.
 */
export function DiamondDivider({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none mx-auto flex max-w-[1536px] items-center gap-3 px-8 sm:px-14 lg:px-20 ${className}`}
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#0e283e]/16 to-[#0e283e]/22" />
      <span className="h-2 w-2 rotate-45 border border-[#c9a35f] bg-[#e8ce9c]/60" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#0e283e]/16 to-[#0e283e]/22" />
    </div>
  )
}
