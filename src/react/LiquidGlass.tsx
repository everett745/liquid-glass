import React, { useRef, useEffect } from 'react'
import type { LiquidGlassProps } from './types'
import { LiquidGlassInstance } from '../LiquidGlassInstance'
import { useRefResolver } from './useRefResolver'

export function LiquidGlass({
  className,
  style,
  children,
  backgroundSource,
  ref,
  ...coreOptions
}: LiquidGlassProps) {
  const { internalRef, resolveRef } = useRefResolver<HTMLDivElement>(ref)
  const instanceRef = useRef<LiquidGlassInstance | null>(null)
  const isFirstRender = useRef(true)

  useEffect(() => {
    const el = internalRef.current
    if (!el) return
    instanceRef.current = new LiquidGlassInstance(el, {
      ...coreOptions,
      backgroundSource: backgroundSource?.current ?? undefined,
    })
    return () => {
      instanceRef.current?.destroy()
      instanceRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    instanceRef.current?.update({
      ...coreOptions,
      backgroundSource: backgroundSource?.current ?? undefined,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    coreOptions.mode,
    coreOptions.blur,
    coreOptions.saturation,
    coreOptions.brightness,
    coreOptions.displacement,
    coreOptions.aberration,
    coreOptions.interactive,
    backgroundSource,
  ])

  return (
    <div ref={resolveRef} className={className} style={style}>
      {children}
    </div>
  )
}
