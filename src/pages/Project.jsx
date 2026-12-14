import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowRight, ArrowRightLeft, ArrowUpRight, Building2, CalendarCheck, CalendarDays, ClipboardCheck, Code, CreditCard, Dumbbell,
  FileCheck, Handshake, IdCard, IndianRupee, KeyRound, ListChecks, LogIn, LogOut, MailCheck, Mic, Package, Power, QrCode, School,
  ScrollText, Search, Send, ShieldCheck, ShoppingCart, Smartphone, Sparkles, Star, Target, Ticket, UserCheck, UserPlus, Users, Waypoints,
} from 'lucide-react'
import Nav from '../components/Nav.jsx'
import Art from '../components/Art.jsx'
import Film from '../components/Film.jsx'
import Logo from '../components/Logo.jsx'
import { getProject, projects } from '../data/projects.js'
import { useTitle } from '../hooks.js'
import NotFound from './NotFound.jsx'

const ICONS = {
  ArrowRightLeft, Building2, CalendarCheck, CalendarDays, ClipboardCheck, Code, CreditCard, Dumbbell, FileCheck, Handshake, IdCard,
  IndianRupee, KeyRound, ListChecks, LogIn, LogOut, MailCheck, Mic, Package, Power, QrCode, School, ScrollText, Search, Send,
  ShieldCheck, ShoppingCart, Smartphone, Sparkles, Star, Target, Ticket, UserCheck, UserPlus, Users, Waypoints,
}

/** The big icon redraws itself as each step reaches the middle of the screen. */
function Steps({ p }) {
  const list = useRef(null)
  const [active, setActive] = useState(0)
  useEffect(() => {
    const items = [...list.current.children]
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(items.indexOf(e.target))
    }, { rootMargin: '-45% 0px -45% 0px' })
    items.forEach((i) => io.observe(i))
    return () => io.disconnect()
  }, [])
  const Big = ICONS[p.steps[active][0]]
  return (
    <section className="how">
      <div className="how-stage">
        <h2>How it works</h2>
        <div className={`how-icon theme-${p.theme}`} aria-hidden="true">
          <Big key={active} strokeWidth={1.4} />
          <div className="how-dots">{p.steps.map(([, t], i) => <i key={t} className={i <= active ? 'is-on' : ''} />)}</div>
        </div>
      </div>
      <ol ref={list}>
        {p.steps.map(([icon, title, text], i) => {
          const Icon = ICONS[icon]
          return (
            <li key={title} className={i === active ? 'is-active' : ''}>
              <span className={`how-small theme-${p.theme}`} aria-hidden="true"><Icon size={26} strokeWidth={1.75} /></span>
              <div><h3>{title}</h3><p>{text}</p></div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function Case({ p }) {
  const next = projects[(projects.indexOf(p) + 1) % projects.length]
  return (
    <main id="main">
      <header className={`opener theme-${p.theme}`}>
        <Nav />
        <div className="opener-copy">
          <p className="where">{p.where}</p>
          <h1>{p.name}</h1>
          <p className="lead">{p.line}</p>
          {(p.link || p.film) && (
            <div className="actions">
              {p.link && <a className="btn" href={p.link[1]} target="_blank" rel="noreferrer">{p.link[0]} <ArrowUpRight size={20} aria-hidden="true" /></a>}
              {p.film && <Film {...p.film} className={p.link ? 'link' : 'btn'}>Watch the film, {p.film.time}</Film>}
            </div>
          )}
        </div>
        <Art slug={p.slug} play />
      </header>

      <section className="why">
        <div>
          <h2>Why it was needed</h2>
          <p className="why-text">{p.why}</p>
        </div>
        <div>
          <h2>Who uses it</h2>
          <ul>{p.uses.map((u) => <li key={u}>{u}</li>)}</ul>
        </div>
      </section>

      <Steps p={p} />

      <section className="built">
        <h2>How I built it</h2>
        <dl>{p.built.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      </section>

      <section className="used">
        <h2>What I used</h2>
        <ul>
          {p.stack.map(([name, use]) => (
            <li key={name}><Logo name={name} /><strong>{name}</strong><span>{use}</span></li>
          ))}
        </ul>
      </section>

      <Link className={`next theme-${next.theme}`} to={`/projects/${next.slug}`}>
        <span><em>Next project</em><strong>{next.name} <ArrowRight aria-hidden="true" /></strong></span>
        <Art slug={next.slug} />
      </Link>
    </main>
  )
}

export default function Project() {
  const { slug } = useParams()
  const p = getProject(slug)
  useTitle(p?.name || 'Page not found')
  return p ? <Case key={slug} p={p} /> : <NotFound />
}
