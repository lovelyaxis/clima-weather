import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../hooks/useInView.js'

export default function CountUp({
  value,
  duration = 1000,
  format = (number) => String(number),
}) {
  const target = Number(value) || 0
  const [current, setCurrent] = useState(0)
  const currentRef = useRef(0)
  const reduced = prefersReducedMotion()

  useEffect(() => {
    if (prefersReducedMotion() || target === currentRef.current) {
      return undefined
    }

    const from = currentRef.current
    let frame
    const start = performance.now()

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = Math.round(from + (target - from) * eased)

      currentRef.current = next
      setCurrent(next)

      if (progress < 1) {
        frame = requestAnimationFrame(tick)
      }
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [target, duration])

  if (reduced) {
    return format(target)
  }

  return format(current)
}
