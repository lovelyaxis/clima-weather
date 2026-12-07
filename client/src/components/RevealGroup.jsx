import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../hooks/useInView.js'

const STAGGER_MAX_INDEX = 7
const ABOVE_FOLD_RATIO = 0.9

export default function RevealGroup({
  as: Tag = 'div',
  className = '',
  stagger = 80,
  children,
  ...props
}) {
  const ref = useRef(null)

  useEffect(() => {
    const container = ref.current
    if (!container) return undefined

    const reduced = prefersReducedMotion()
    const supportsObserver = typeof IntersectionObserver !== 'undefined'

    const observer =
      reduced || !supportsObserver
        ? null
        : new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (!entry.isIntersecting) return
                entry.target.classList.add('reveal-in')
                observer.unobserve(entry.target)
              })
            },
            { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
          )

    function reveal(item, fast) {
      item.style.setProperty('--reveal-delay', '0ms')
      item.classList.add('reveal-in')
      if (fast) item.classList.add('reveal-fast')
    }

    function setup(item, index) {
      if (item.classList.contains('reveal-in')) return

      if (!observer) {
        reveal(item, true)
        return
      }

      const rect = item.getBoundingClientRect()
      const aboveFold =
        rect.top < window.innerHeight * ABOVE_FOLD_RATIO && rect.bottom > 0

      if (aboveFold) {
        reveal(item, true)
        return
      }

      const delay = Math.min(index, STAGGER_MAX_INDEX) * stagger
      item.style.setProperty('--reveal-delay', `${delay}ms`)
      observer.observe(item)
    }

    function setupAll() {
      Array.from(container.children).forEach(setup)
    }

    setupAll()

    const mutation = new MutationObserver(setupAll)
    mutation.observe(container, { childList: true })

    return () => {
      observer?.disconnect()
      mutation.disconnect()
    }
  }, [stagger])

  return (
    <Tag ref={ref} className={`reveal-group ${className}`} {...props}>
      {children}
    </Tag>
  )
}
