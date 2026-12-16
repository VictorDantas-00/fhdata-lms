import { ExternalLink } from 'lucide-react'
import type { ReactNode } from 'react'

interface LinkExternoProps {
  href: string
  children: ReactNode
  className?: string
}

export function LinkExterno({ href, children, className = '' }: LinkExternoProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1 text-blue-700 hover:underline ${className}`}
    >
      {children}
      <ExternalLink aria-hidden className="h-3.5 w-3.5 shrink-0" />
      <span className="sr-only">(abre em nova aba)</span>
    </a>
  )
}
