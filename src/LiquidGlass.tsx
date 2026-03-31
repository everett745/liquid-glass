import React from 'react'
import type { LiquidGlassProps, Mode } from './types'
import { useDetectBrowser } from './hooks/useDetectBrowser'
import { CssRenderer } from './renderers/CssRenderer'
import { SvgRenderer } from './renderers/SvgRenderer'
import { WebGLRenderer } from './renderers/WebGLRenderer'

function resolveMode(mode: Mode, browser: 'chrome' | 'other'): 'svg' | 'webgl' | 'css' {
  if (mode === 'auto') return browser === 'chrome' ? 'svg' : 'css'
  if (mode === 'svg' || mode === 'webgl' || mode === 'css') return mode
  return 'css'
}

export const LiquidGlass = React.forwardRef<HTMLDivElement, LiquidGlassProps>(
  function LiquidGlass(props, _ref) {
    const { mode = 'auto' } = props
    const browser = useDetectBrowser()
    const effectiveMode = resolveMode(mode, browser)

    if (effectiveMode === 'svg') return <SvgRenderer {...props} />
    if (effectiveMode === 'webgl') return <WebGLRenderer {...props} />
    return <CssRenderer {...props} />
  }
)

LiquidGlass.displayName = 'LiquidGlass'
