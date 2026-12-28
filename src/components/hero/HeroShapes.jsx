/**
 * Exact vector recreation of the JoysStay Hero organic background wave
 * and right-side layered lavender + clipped photo frame.
 *
 * ViewBox mirrors the hero portion of public/ref/JoysStay_ Peaceful Nature Escape.png (1536 x 760).
 */

export function HeroBackgroundWave() {
  return (
    <svg
      viewBox="0 0 1536 760"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
    >
      {/* Subtle light cream organic ambient shape under bottom edge (matches reference soft contour) */}
      <path
        d="M0,0 L422,0
           C426,64 468,118 548,144
           C642,174 714,262 728,368
           C744,492 786,584 742,642
           C702,695 572,684 440,694
           C288,705 162,724 0,680 Z"
        fill="#0C2420"
      />
    </svg>
  )
}

export function HeroPhotoShape({ slides, activeIndex }) {
  return (
    <div className="relative w-full">
      <svg
        viewBox="0 0 920 640"
        className="h-auto w-full overflow-visible drop-shadow-[0_24px_45px_rgba(12,36,32,0.12)]"
        role="img"
        aria-label={slides[activeIndex].alt}
      >
        <defs>
          {/* Exact asymmetric organic photo mask matching the reference silhouette */}
          <clipPath id="joysstay-hero-photo-clip">
            <path
              d="M172,56
                 L460,26
                 C502,22 528,44 538,76
                 C544,94 562,100 588,96
                 L784,64
                 C832,56 862,96 846,144
                 L712,506
                 C696,550 658,578 606,584
                 C422,606 196,574 68,538
                 C26,526 2,486 12,442
                 L84,126
                 C94,82 128,60 172,56 Z"
            />
          </clipPath>

          {/* Subtle gradient tint for lavender/periwinkle back-shape matching reference */}
          <linearGradient id="joysstay-lavender-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D7CEE8" />
            <stop offset="55%" stopColor="#C4C8E0" />
            <stop offset="100%" stopColor="#CFCBD9" />
          </linearGradient>

          {/* Very gentle bottom inner scrim so the image feels grounded behind floating booking bar */}
          <linearGradient id="joysstay-photo-scrim" x1="0%" y1="60%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0C2420" stopOpacity="0" />
            <stop offset="100%" stopColor="#0C2420" stopOpacity="0.32" />
          </linearGradient>
        </defs>

        {/* Offset back organic silhouette (lavender peek at top shoulder + right curve) */}
        <path
          d="M210,48
             L560,6
             C612,0 644,28 648,72
             L824,132
             C874,148 896,204 878,256
             L754,536
             C736,578 696,604 646,608
             L198,582
             C152,578 122,542 132,494
             L156,102
             C160,66 180,52 210,48 Z"
          fill="url(#joysstay-lavender-grad)"
        />

        {/* Subtle warm-cream cutout halo gap along the upper shoulder just like the reference */}
        <path
          d="M172,56
             L460,26
             C502,22 528,44 538,76
             C544,94 562,100 588,96
             L784,64
             C832,56 862,96 846,144
             L712,506
             C696,550 658,578 606,584
             C422,606 196,574 68,538
             C26,526 2,486 12,442
             L84,126
             C94,82 128,60 172,56 Z"
          fill="#FAF4F0"
          transform="translate(-4, -3)"
          opacity="0.25"
        />

        {/* Clipped Photo Slides with smooth cross-fade */}
        <g clipPath="url(#joysstay-hero-photo-clip)">
          {slides.map((slide, idx) => {
            const isCurrent = idx === activeIndex
            return (
              <image
                key={slide.src}
                href={slide.src}
                x={slide.offsetX ?? 0}
                y={slide.offsetY ?? 0}
                width={slide.width ?? 920}
                height={slide.height ?? 640}
                preserveAspectRatio={slide.preserveAspectRatio || 'xMidYMid slice'}
                style={{
                  opacity: isCurrent ? 1 : 0,
                  transition: 'opacity 650ms cubic-bezier(0.22, 1, 0.36, 1), transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
                  transform: isCurrent ? 'scale(1)' : 'scale(1.03)',
                  transformOrigin: '480px 300px',
                }}
              />
            )
          })}
          {/* Soft depth scrim */}
          <rect x="0" y="0" width="920" height="640" fill="url(#joysstay-photo-scrim)" pointerEvents="none" />
        </g>
      </svg>
    </div>
  )
}

