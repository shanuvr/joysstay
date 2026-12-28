// A small twig with pointed leaves. Use inside an <svg>.
const LEAVES = [
  [20, -4, -48, 1],
  [42, 2, 42, 0.9],
  [68, -2, -36, 0.85],
  [96, 0, 4, 0.75],
]

export default function Sprig({ x, y, angle, size = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`} style={{ filter: 'blur(1.5px)' }}>
      <path d="M0,0 Q50,6 100,0" stroke="#223c5c" strokeWidth="3" fill="none" />
      {LEAVES.map(([lx, ly, turn, s]) => (
        <g key={lx} transform={`translate(${lx} ${ly}) rotate(${turn}) scale(${s})`}>
          <path d="M0,0 C14,-20 40,-18 62,0 C40,18 14,20 0,0 Z" fill="#386291" />
          <path d="M0,0 H54" stroke="#7da6d4" strokeWidth="1.5" />
        </g>
      ))}
    </g>
  )
}

