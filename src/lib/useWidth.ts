import { useLayoutEffect, useRef, useState } from 'react'

/** Width of an element, measured before paint so layouts never flash. */
export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(1000)
  useLayoutEffect(() => {
    const el = ref.current!
    const read = () => el.clientWidth && setWidth(el.clientWidth)
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, width] as const
}
