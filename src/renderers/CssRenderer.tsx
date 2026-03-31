import type React from 'react'
import type { LiquidGlassProps } from '../types'

export function CssRenderer({
  radius = 20,
  blur = 8,
  saturation = 1.4,
  brightness = 1.05,
  className,
  style,
  children,
}: LiquidGlassProps) {
  const backdropFilter = `blur(${blur}px) saturate(${saturation}) brightness(${brightness})`

  return (
    <div
      className={className}
      style={{
        borderRadius: radius,
        backdropFilter,
        WebkitBackdropFilter: backdropFilter,
        ...style,
      }}
    >
      {children}
    </div>
  )
}
