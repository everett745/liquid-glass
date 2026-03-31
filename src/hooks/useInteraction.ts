import type React from 'react'
import { useEffect, useRef, useState } from 'react'

export interface PointerPosition {
  x: number
  y: number
}

export function useInteraction(
  enabled: boolean,
  targetRef: React.RefObject<HTMLElement | null>
): PointerPosition {
  const [pos, setPos] = useState<PointerPosition>({ x: 0, y: 0 })
  const enabledRef = useRef(enabled)
  enabledRef.current = enabled

  useEffect(() => {
    if (!enabled) {
      setPos({ x: 0, y: 0 })
      return
    }
    const el = targetRef.current
    if (!el) return

    const handlePointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const y = ((e.clientY - rect.top) / rect.height) * 2 - 1
      setPos({ x, y })
    }

    const handlePointerLeave = () => setPos({ x: 0, y: 0 })

    el.addEventListener('pointermove', handlePointerMove)
    el.addEventListener('pointerleave', handlePointerLeave)

    return () => {
      el.removeEventListener('pointermove', handlePointerMove)
      el.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [enabled, targetRef])

  return pos
}
