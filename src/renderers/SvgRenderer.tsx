import React, { useId, useRef, useEffect } from 'react'
import type { LiquidGlassProps } from '../types'
import { useInteraction } from '../hooks/useInteraction'

export function SvgRenderer({
  radius = 20,
  blur = 8,
  saturation = 1.4,
  brightness = 1.05,
  displacement = 60,
  aberration = 2,
  interactive = false,
  className,
  style,
  children,
}: LiquidGlassProps) {
  const reactId = useId()
  // sanitize for SVG id attribute — remove special chars
  const filterId = `lg-${reactId.replace(/[^a-zA-Z0-9]/g, '')}`
  const turbulenceRef = useRef<SVGFETurbulenceElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number | null>(null)

  const pointer = useInteraction(interactive, containerRef)

  // Animate turbulence baseFrequency when interactive
  useEffect(() => {
    if (!interactive || !turbulenceRef.current) return

    let frame = 0
    const animate = () => {
      frame++
      const el = turbulenceRef.current
      if (!el) return

      // Modulate baseFrequency slightly based on pointer and time
      const base = 0.015
      const px = pointer.x * 0.003
      const py = pointer.y * 0.003
      const time = Math.sin(frame * 0.02) * 0.002
      el.setAttribute('baseFrequency', `${base + px + time} ${base + py + time}`)

      rafRef.current = requestAnimationFrame(animate)
    }

    rafRef.current = requestAnimationFrame(animate)
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [interactive, pointer.x, pointer.y])

  const hasAberration = aberration > 0

  // backdrop-filter applies SVG filter + CSS filters to the content behind the element
  const backdropFilter = [
    `url(#${filterId})`,
    `blur(${blur}px)`,
    `saturate(${saturation})`,
    `brightness(${brightness})`,
  ].join(' ')

  return (
    <div ref={containerRef} className={className} style={{ position: 'relative', ...style }}>
      {/* Hidden SVG filter definition */}
      <svg
        style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
        aria-hidden="true"
      >
        <defs>
          <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
            <feTurbulence
              ref={turbulenceRef}
              type="fractalNoise"
              baseFrequency="0.015"
              numOctaves={2}
              seed={1}
              result="noise"
            />
            {hasAberration ? (
              <>
                {/* Chromatic aberration: displace R, G, B channels separately */}
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="noise"
                  scale={displacement + aberration}
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="displaced_r"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="noise"
                  scale={displacement}
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="displaced_g"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="noise"
                  scale={displacement - aberration}
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="displaced_b"
                />
                {/* Extract R channel from displaced_r */}
                <feColorMatrix in="displaced_r" type="matrix"
                  values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                  result="only_r"
                />
                {/* Extract G channel from displaced_g */}
                <feColorMatrix in="displaced_g" type="matrix"
                  values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                  result="only_g"
                />
                {/* Extract B channel from displaced_b */}
                <feColorMatrix in="displaced_b" type="matrix"
                  values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                  result="only_b"
                />
                <feBlend in="only_r" in2="only_g" mode="screen" result="rg" />
                <feBlend in="rg" in2="only_b" mode="screen" />
              </>
            ) : (
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale={displacement}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            )}
          </filter>
        </defs>
      </svg>

      {/* Glass element */}
      <div
        style={{
          borderRadius: radius,
          backdropFilter,
          WebkitBackdropFilter: backdropFilter,
        }}
      >
        {children}
      </div>
    </div>
  )
}
