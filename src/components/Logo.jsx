import { LOGOS } from '../data/logos.js'

/** Official mark for a tool. Tools without a published mark show their name only. */
export default function Logo({ name, mono = false }) {
  const paths = LOGOS[name]
  if (!paths) return null
  return (
    <svg className="logo" viewBox="0 0 24 24" aria-hidden="true">
      {paths.map(([hex, d]) => <path key={d.slice(0, 24)} d={d} fill={mono ? 'currentColor' : hex} />)}
    </svg>
  )
}
