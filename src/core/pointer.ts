export interface PointerPosition {
  x: number
  y: number
}

export interface PointerTracker {
  getPosition(): PointerPosition
  destroy(): void
}

export function createPointerTracker(el: HTMLElement): PointerTracker {
  let position: PointerPosition = { x: 0, y: 0 }

  const onPointerMove = (e: PointerEvent) => {
    const rect = el.getBoundingClientRect()
    position = {
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
    }
  }

  const onPointerLeave = () => {
    position = { x: 0, y: 0 }
  }

  el.addEventListener('pointermove', onPointerMove)
  el.addEventListener('pointerleave', onPointerLeave)

  return {
    getPosition: () => position,
    destroy() {
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerleave', onPointerLeave)
    },
  }
}
