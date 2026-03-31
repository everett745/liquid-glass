import type React from 'react'

export type Mode = 'svg' | 'webgl' | 'css' | 'auto'

export interface LiquidGlassProps {
  mode?: Mode
  radius?: number
  blur?: number
  saturation?: number
  brightness?: number
  displacement?: number
  aberration?: number
  backgroundSource?: React.RefObject<HTMLImageElement | HTMLCanvasElement | null>
  interactive?: boolean
  className?: string
  style?: React.CSSProperties
  children?: React.ReactNode
}
