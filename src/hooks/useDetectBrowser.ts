import { useMemo } from 'react'

export type BrowserType = 'chrome' | 'other'

export function useDetectBrowser(): BrowserType {
  return useMemo(() => {
    if (typeof navigator === 'undefined') return 'other'
    const ua = navigator.userAgent
    const isChrome = ua.includes('Chrome') && !ua.includes('Edg')
    return isChrome ? 'chrome' : 'other'
  }, [])
}
