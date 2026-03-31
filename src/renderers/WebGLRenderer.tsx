import React, { useRef } from 'react'
import type { LiquidGlassProps } from '../types'
import { useInteraction } from '../hooks/useInteraction'
import { useWebGLRenderer } from './webgl/useWebGLRenderer'

export function WebGLRenderer({
  radius = 20,
  blur = 8,
  saturation = 1.4,
  brightness = 1.05,
  displacement = 60,
  aberration = 2,
  backgroundSource,
  interactive = false,
  className,
  style,
  children,
}: LiquidGlassProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useInteraction(interactive, containerRef)

  const bgSource = backgroundSource?.current ?? undefined

  useWebGLRenderer(canvasRef, bgSource, { displacement, aberration, pointer })

  const backdropFilter = `blur(${blur}px) saturate(${saturation}) brightness(${brightness})`

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        position: 'relative',
        borderRadius: radius,
        overflow: 'hidden',
        backdropFilter,
        WebkitBackdropFilter: backdropFilter,
        ...style,
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </div>
  )
}
