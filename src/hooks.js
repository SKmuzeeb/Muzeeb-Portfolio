import { useEffect } from 'react'

export const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Muzeeb Shaik` : 'Muzeeb Shaik | Full stack developer and founder of Hire Target'
  }, [title])
}
