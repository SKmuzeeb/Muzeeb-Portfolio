import { useEffect, useRef } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Nav from '../components/Nav.jsx'
import Art from '../components/Art.jsx'
import Figure from '../components/figures.jsx'
import Film from '../components/Film.jsx'
import Logo from '../components/Logo.jsx'
import { contentsOf, getProject, projects } from '../data/projects.js'
import { useTitle } from '../hooks.js'
import NotFound from './NotFound.jsx'

/** Every page of the project. It stays in place while the content beside it changes. */
function Side({ p }) {
  const nav = useRef(null)
  const { pathname } = useLocation()
  useEffect(() => {
    const here = nav.current.querySelector('[aria-current]')
    nav.current.scrollLeft = here.offsetLeft - (nav.current.clientWidth - here.offsetWidth) / 2
  }, [pathname])
  const pages = [{ to: `/projects/${p.slug}`, name: 'Overview' }, ...contentsOf(p)]
  return (
    <aside className="side">
      <p className="side-name">{p.name}</p>
      <nav ref={nav} aria-label={`Pages of ${p.name}`}>
        <ul>
          {pages.map((x) => <li key={x.to}><Link to={x.to} aria-current={x.to === pathname ? 'page' : undefined}>{x.name}</Link></li>)}
        </ul>
      </nav>
    </aside>
  )
}

function Overview({ p }) {
  return (
    <>
      <header className="intro">
        <div>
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
        <div className={`show theme-${p.theme}`}><Art slug={p.slug} play /></div>
      </header>

      <section className="why">
        <div>
          <h2>Why it was needed</h2>
          <p className="why-text">{p.why}</p>
          <p className="why-mine">{p.mine}</p>
        </div>
        <div>
          <h2>Who uses it</h2>
          <ul>{p.uses.map((u) => <li key={u}>{u}</li>)}</ul>
        </div>
      </section>

      <section className="contents">
        <h2>{p.related ? 'What it makes' : 'What I built'}</h2>
        <ul>
          {contentsOf(p).map((c) => (
            <li key={c.to}><Link to={c.to}><h3>{c.name}</h3><p>{c.line}</p><ArrowRight aria-hidden="true" /></Link></li>
          ))}
        </ul>
      </section>

      <section className="used">
        <h2>What I used</h2>
        <ul>
          {p.stack.map(([name, use]) => (
            <li key={name}><Logo name={name} /><strong>{name}</strong><span>{use}</span></li>
          ))}
        </ul>
      </section>
    </>
  )
}

function Part({ p, part }) {
  const after = p.parts[p.parts.indexOf(part) + 1]
  return (
    <>
      <header>
        <h1>{part.name}</h1>
        <p className="lead">{part.line}</p>
      </header>
      <div className="part-first">
        <div className={`show theme-${p.theme}`}><Figure show={part.show} label={`${part.name}, interactive example`} /></div>
        <section>
          <h2>What it does</h2>
          <dl className="points">{part.points.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        </section>
      </div>
      <div className="part-more">
        <section className="works">
          <h2>How it works</h2>
          <ol>{part.steps.map((s) => <li key={s}>{s}</li>)}</ol>
        </section>
        <section className="part-tools">
          <h2>Built with</h2>
          <ul>{part.tools.map((t) => <li key={t}><Logo name={t} />{t}</li>)}</ul>
          {part.art && <Art slug={part.art} />}
        </section>
      </div>
      {after && <Link className="turn" to={`/projects/${p.slug}/${after.slug}`}><span>Next</span><strong>{after.name} <ArrowRight aria-hidden="true" /></strong></Link>}
    </>
  )
}

export default function Project() {
  const { slug, part: partSlug } = useParams()
  const p = getProject(slug)
  const part = partSlug && p?.parts.find((x) => x.slug === partSlug)
  const found = p && (!partSlug || part)
  useTitle(found ? (part ? `${part.name}, ${p.name}` : p.name) : 'Page not found')
  if (!found) return <NotFound />
  const next = projects[(projects.indexOf(p) + 1) % projects.length]
  return (
    <main id="main">
      <div className={`work theme-${p.theme}`}>
        <Nav />
        <Side key={slug} p={p} />
        <article className="page" key={`${slug}/${partSlug}`}>{part ? <Part p={p} part={part} /> : <Overview p={p} />}</article>
      </div>
      {(!part || part === p.parts.at(-1)) && (
        <Link className={`next theme-${next.theme}`} to={`/projects/${next.slug}`}>
          <span><em>Next project</em><strong>{next.name} <ArrowRight aria-hidden="true" /></strong></span>
          <Art key={next.slug} slug={next.slug} />
        </Link>
      )}
    </main>
  )
}
