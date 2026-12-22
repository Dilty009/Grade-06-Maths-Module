import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { useWorld, view, type Shot } from './world'

/** An open part of a screen. The camera frames its shot inside it. */
export default function Hole({ shot, children }: { shot: Shot; children?: ReactNode }) {
  const element = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const measure = () => {
      const box = element.current!.getBoundingClientRect()
      Object.assign(view, { x: box.left, y: box.top, width: Math.max(box.width, 1), height: Math.max(box.height, 1) })
    }
    measure()
    useWorld.setState({ shot })
    const observer = new ResizeObserver(measure)
    observer.observe(element.current!)
    addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      removeEventListener('resize', measure)
    }
  }, [shot])
  return <div ref={element} className="stage">{children}</div>
}
