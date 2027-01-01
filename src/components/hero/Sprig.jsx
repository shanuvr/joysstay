// A small twig with pointed leaves. Use inside an <svg>.
const DEFAULT_LEAVES = [
  [20, -4, -48, 1],
  [42, 2, 42, 0.9],
  [68, -2, -36, 0.85],
  [96, 0, 4, 0.75],
]

const LUSH_LEAVES = [
  [18, -6, -56, 1.18, '#366528'],
  [36, 6, 48, 1.1, '#2b551f'],
  [62, -4, -40, 1.05, '#467a32'],
  [84, 5, 34, 0.98, '#3c6e2b'],
  [108, -2, -26, 0.9, '#568c3e'],
  [128, 2, 12, 0.84, '#6aa04d'],
]

export default function Sprig({ x, y, angle, size = 1, tone = 'default' }) {
  if (tone === 'lush') {
    return (
      <g
        transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}
        style={{ filter: 'blur(2.4px)' }}
        aria-hidden="true"
      >
        <path d="M0,0 Q66,8 134,0" stroke="#25481b" strokeWidth="4" fill="none" />
        {LUSH_LEAVES.map(([lx, ly, turn, s, fill]) => (
          <g key={lx} transform={`translate(${lx} ${ly}) rotate(${turn}) scale(${s})`}>
            <path d="M0,0 C18,-26 52,-24 78,0 C52,24 18,26 0,0 Z" fill={fill} opacity="0.92" />
            <path d="M2,0 H68" stroke="#9cc476" strokeWidth="1.6" opacity="0.65" />
          </g>
        ))}
      </g>
    )
  }

  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`} style={{ filter: 'blur(1.5px)' }}>
      <path d="M0,0 Q50,6 100,0" stroke="#3b5245" strokeWidth="3" fill="none" />
      {DEFAULT_LEAVES.map(([lx, ly, turn, s]) => (
        <g key={lx} transform={`translate(${lx} ${ly}) rotate(${turn}) scale(${s})`}>
          <path d="M0,0 C14,-20 40,-18 62,0 C40,18 14,20 0,0 Z" fill="#526d5a" />
          <path d="M0,0 H54" stroke="#7c9882" strokeWidth="1.5" />
        </g>
      ))}
    </g>
  )
}
