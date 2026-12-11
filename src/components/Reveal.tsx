import { useEffect, useRef, type ReactNode, type CSSProperties } from 'react'

type RevealProps = { children: ReactNode; className?: string; delay?: number }

export function Reveal({ children, className = '', delay = 0 }: RevealProps) {
  const element = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = element.current
    if (!node || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        node.classList.add('is-revealed')
        observer.disconnect()
      }
    }, { threshold: .08 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return <div ref={element} className={`reveal ${className}`} style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}>{children}</div>
}
