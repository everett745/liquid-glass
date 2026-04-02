import React, { useCallback } from 'react'


export function useRefResolver<T extends HTMLElement>(ref: React.Ref<T> = null) {
  const internalRef = React.useRef<T>(null)

  const resolveRef = useCallback((node: T) => {
    internalRef.current = node
    if (typeof ref === 'function') ref(node)
    else if (ref) (ref as React.RefObject<T | null>).current = node
  }, [ref])

  return { internalRef, resolveRef }
}
