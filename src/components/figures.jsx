/**
 * One small interactive figure per project part. They show how a feature
 * behaves with made-up values; nothing here is a picture of the real product.
 */
import { useEffect, useState } from 'react'
import {
  AppWindow, ArrowRight, BookOpen, Check, CheckCheck, ClipboardPaste, FileCheck, House, KeyRound, ListChecks, Mic, Minus, PencilLine,
  Play, Plus, RotateCcw, Search, Send, Smartphone, Users, WifiOff,
} from 'lucide-react'
import Logo from './Logo.jsx'

const ICONS = { AppWindow, BookOpen, CheckCheck, ClipboardPaste, FileCheck, House, KeyRound, ListChecks, Mic, PencilLine, Search, Send, Smartphone, Users }

function Choice({ label, options, value, onChange }) {
  return (
    <div className="f-choice" role="group" aria-label={label}>
      {options.map((o) => <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)}>{o}</button>)}
    </div>
  )
}

const Sample = ({ children }) => <p className="f-note">{children}</p>

/* ── Migratron ──────────────────────────────────────────── */

function Pairs({ from, to, fromName = from, toName = to, rows }) {
  const [moved, setMoved] = useState(0)
  const done = moved === rows.length
  useEffect(() => {
    if (moved === 0 || done) return undefined
    const t = setTimeout(() => setMoved(moved + 1), 420)
    return () => clearTimeout(t)
  }, [moved, done])
  return (
    <>
      <table className="f-pairs">
        <thead>
          <tr><th scope="col"><Logo name={from} />{fromName}</th><th><span className="sr">becomes</span></th><th scope="col"><Logo name={to} />{toName}</th></tr>
        </thead>
        <tbody>
          {rows.map(([a, b], i) => (
            <tr key={a} className={i < moved ? 'is-done' : ''}>
              <td>{a}</td><td aria-hidden="true">{i < moved ? <Check size={18} /> : <ArrowRight size={18} />}</td><td>{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" className="f-btn" onClick={() => setMoved(done ? 0 : Math.max(moved, 1))}>
        {done ? <RotateCcw size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}{done ? 'Start again' : 'Run the migration'}
      </button>
    </>
  )
}

const PEOPLE = [['Asha', 1, 1], ['Daniel', 1, 0], ['Fatima', 1, 1], ['Kiran', 0, 1], ['Leela', 1, 0], ['Omar', 0, 1]]

function Merge() {
  const [view, setView] = useState('Before')
  const one = view === 'After'
  const tenants = one ? [['One tenant', PEOPLE.map(([n]) => n)]] : [['Tenant A', PEOPLE.filter((p) => p[1]).map(([n]) => n)], ['Tenant B', PEOPLE.filter((p) => p[2]).map(([n]) => n)]]
  const accounts = tenants.reduce((n, [, l]) => n + l.length, 0)
  return (
    <>
      <Choice label="Before or after" options={['Before', 'After']} value={view} onChange={setView} />
      <div className={`f-tenants${one ? ' is-one' : ''}`}>
        {tenants.map(([name, list]) => (
          <div key={name}><strong>{name}</strong><ul>{list.map((n) => <li key={n}>{n}</li>)}</ul></div>
        ))}
      </div>
      <p className="f-read" aria-live="polite"><strong>Paying for {accounts} accounts, for {PEOPLE.length} people</strong></p>
      <Sample>Example company. Asha and Fatima had an account on each side.</Sample>
    </>
  )
}

/* ── Shared ─────────────────────────────────────────────── */

function Roles({ rows, who }) {
  const names = Object.keys(who)
  const [role, setRole] = useState(names[0])
  return (
    <>
      <Choice label="Role" options={names} value={role} onChange={setRole} />
      <ul className="f-roles" aria-live="polite">
        {rows.map((r, i) => (
          <li key={r} className={who[role][i] ? 'is-on' : ''}>
            <span>{r}</span><em>{who[role][i] ? <Check size={18} aria-hidden="true" /> : <Minus size={18} aria-hidden="true" />}{who[role][i] ? 'Allowed' : 'No access'}</em>
          </li>
        ))}
      </ul>
      <Sample>Simplified. Choose a role to see what it opens.</Sample>
    </>
  )
}

function Path({ stops }) {
  const [at, setAt] = useState(0)
  return (
    <>
      <ol className="f-path">
        {stops.map(([icon, text], i) => {
          const Icon = ICONS[icon]
          return <li key={text} className={i <= at ? 'is-on' : ''} aria-current={i === at ? 'step' : undefined}><i><Icon size={24} strokeWidth={1.75} aria-hidden="true" /></i><span>{text}</span></li>
        })}
      </ol>
      <button type="button" className="f-btn" onClick={() => setAt((at + 1) % stops.length)}>
        {at === stops.length - 1 ? <RotateCcw size={18} aria-hidden="true" /> : <ArrowRight size={18} aria-hidden="true" />}{at === stops.length - 1 ? 'Start again' : 'Next step'}
      </button>
    </>
  )
}

const clock = (m) => `${Math.floor(m)}:${String(Math.round((m % 1) * 60)).padStart(2, '0')}`

function Evidence({ length, events }) {
  const [on, setOn] = useState(0)
  const [, icon, title, text] = events[on]
  const Icon = ICONS[icon]
  return (
    <>
      <div className="f-event" aria-live="polite">
        <i><Icon size={40} strokeWidth={1.5} aria-hidden="true" /></i>
        <div><span>At {clock(events[on][0])}</span><strong>{title}</strong><p>{text}</p></div>
      </div>
      <div className="f-time">
        {events.map(([t, , name], i) => (
          <button key={t} type="button" aria-pressed={i === on} aria-label={`${clock(t)}, ${name}`} style={{ left: `${(t / length) * 100}%` }} onClick={() => setOn(i)} />
        ))}
      </div>
      <div className="f-ends"><span>0:00</span><span>{length}:00</span></div>
      <Sample>Example interview. Select a mark on the timeline.</Sample>
    </>
  )
}

function Talk({ who, lines }) {
  const [shown, setShown] = useState(2)
  const done = shown === lines.length
  return (
    <>
      <ol className="f-talk" aria-live="polite">
        {lines.map(([side, text], i) => <li key={text} className={`${side ? 'is-you' : ''}${i < shown ? ' is-on' : ''}`}><span>{who[side]}</span><p>{text}</p></li>)}
      </ol>
      <button type="button" className="f-btn" onClick={() => setShown(done ? 1 : shown + 1)}>
        {done ? <RotateCcw size={18} aria-hidden="true" /> : <Mic size={18} aria-hidden="true" />}{done ? 'Start again' : lines[shown][0] ? 'Answer' : 'Listen'}
      </button>
    </>
  )
}

/* ── Site2Gym ───────────────────────────────────────────── */

const SHIFT = [['06:00', 'Clocked in', 'Clock in'], ['14:10', 'Report submitted', 'Submit the day’s report'], ['14:15', 'Clocked out', 'Clock out']]

function Shift() {
  const [n, setN] = useState(1)
  const done = n === SHIFT.length
  return (
    <>
      <div className="f-big"><strong>{SHIFT[n - 1][0]}</strong><span>{SHIFT[n - 1][1]}</span></div>
      <ol className="f-log" aria-live="polite">
        {SHIFT.map(([t, label], i) => <li key={t} className={i < n ? 'is-on' : ''}><span>{i < n ? t : '--:--'}</span>{i < n ? label : 'Waiting'}</li>)}
      </ol>
      <button type="button" className="f-btn" onClick={() => setN(done ? 1 : n + 1)}>{done ? 'Start a new shift' : SHIFT[n][2]}</button>
      <Sample>Example shift. Each press adds a line and never changes an old one.</Sample>
    </>
  )
}

const CLUBS = { Central: [['Daily report', 'Submitted', 1], ['Staff on shift', '5 of 5', 1], ['Open service tickets', '0', 1], ['Open member tickets', '1', 1]], Lakeside: [['Daily report', 'Missing', 0], ['Staff on shift', '3 of 4', 0], ['Open service tickets', '4', 0], ['Open member tickets', '2', 1]], Northgate: [['Daily report', 'Submitted', 1], ['Staff on shift', '4 of 4', 1], ['Open service tickets', '2', 0], ['Open member tickets', '0', 1]] }

function Health() {
  const [club, setClub] = useState('Lakeside')
  const bad = CLUBS[club].filter((r) => !r[2]).length
  return (
    <>
      <Choice label="Club" options={Object.keys(CLUBS)} value={club} onChange={setClub} />
      <p className="f-read" aria-live="polite"><strong>{bad ? `${bad} ${bad === 1 ? 'thing needs' : 'things need'} attention` : 'All good today'}</strong></p>
      <dl className="f-health">
        {CLUBS[club].map(([k, v, ok]) => <div key={k} className={ok ? '' : 'is-bad'}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <Sample>Example clubs and numbers.</Sample>
    </>
  )
}

const STATES = ['Open', 'In progress', 'Solved']

function Tickets() {
  const [list, setList] = useState([['Service', 'Treadmill 3 stops by itself', 0], ['Member', 'Charged twice this month', 1], ['Service', 'No hot water in the showers', 1], ['Member', 'Cannot open my booking', 2]])
  return (
    <>
      <ul className="f-tickets">
        {list.map(([kind, text, s], i) => (
          <li key={text}>
            <div><span>{kind}</span><strong>{text}</strong></div>
            <button type="button" data-state={s} aria-label={`${text}: ${STATES[s]}. Move to the next state`} onClick={() => setList(list.map((t, j) => (j === i ? [t[0], t[1], (s + 1) % 3] : t)))}>{STATES[s]}</button>
          </li>
        ))}
      </ul>
      <Sample>Example tickets. Press a state to move one along.</Sample>
    </>
  )
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const HOURS = ['06:00', '07:00', '08:00', '17:00', '18:00']
const TAKEN = new Set(['0-1', '1-0', '1-3', '2-2', '3-1', '3-4', '4-0'])
const OFF = new Set(['0-3', '0-4', '2-0', '4-3', '4-4'])

function Week() {
  const [mine, setMine] = useState(null)
  return (
    <>
      <div className="f-scroll">
        <table className="f-week">
          <thead><tr><th><span className="sr">Hour</span></th>{DAYS.map((d) => <th key={d} scope="col">{d}</th>)}</tr></thead>
          <tbody>
            {HOURS.map((h, r) => (
              <tr key={h}>
                <th scope="row">{h}</th>
                {DAYS.map((d, c) => {
                  const id = `${c}-${r}`
                  if (OFF.has(id)) return <td key={d}><span className="is-off">Off</span></td>
                  if (TAKEN.has(id)) return <td key={d}><span className="is-taken">Taken</span></td>
                  return <td key={d}><button type="button" aria-pressed={mine === id} aria-label={`${d} ${h}`} onClick={() => setMine(mine === id ? null : id)}>{mine === id ? 'Yours' : 'Free'}</button></td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="f-read" aria-live="polite"><strong>{mine ? `Booked for ${DAYS[mine[0]]} at ${HOURS[mine[2]]}` : 'Pick a free hour'}</strong></p>
      <Sample>Example trainer’s week.</Sample>
    </>
  )
}

const rupees = (n) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`

function Split() {
  const [price, setPrice] = useState(100)
  const [share, setShare] = useState(60)
  const trainer = (price * share) / 100
  return (
    <>
      <div className="f-split" aria-live="polite">
        <div style={{ flexGrow: 100 - share }}><span>Company</span><strong>{rupees(price - trainer)}</strong></div>
        <div style={{ flexGrow: share }}><span>Trainer</span><strong>{rupees(trainer)}</strong></div>
      </div>
      <label className="f-range"><span>Session price <b>{rupees(price)}</b></span><input type="range" min="100" max="2000" step="100" value={price} onChange={(e) => setPrice(+e.target.value)} /></label>
      <label className="f-range"><span>Trainer’s share <b>{share}%</b></span><input type="range" min="30" max="70" step="5" value={share} onChange={(e) => setShare(+e.target.value)} /></label>
      <Sample>Move either one to see the two shares.</Sample>
    </>
  )
}

function Order() {
  const [qty, setQty] = useState(1)
  const [stock, setStock] = useState(6)
  const [last, setLast] = useState('Nothing has been charged yet')
  const pay = (ok) => {
    setLast(ok ? `Paid. ${qty} taken off the shelf.` : 'Card declined. The shelf has not changed.')
    if (ok) { setStock(stock - qty); setQty(Math.min(qty, Math.max(stock - qty, 1))) }
  }
  return (
    <>
      <div className="f-shelf" role="img" aria-label={`${stock} left in stock`}>{Array.from({ length: 6 }, (_, i) => <i key={i} className={i >= stock ? 'is-gone' : i >= stock - qty ? 'is-held' : ''} />)}</div>
      <div className="f-row">
        <div className="f-qty">
          <button type="button" aria-label="One less" disabled={qty === 1} onClick={() => setQty(qty - 1)}><Minus size={18} /></button>
          <span aria-live="polite">{qty} in the cart</span>
          <button type="button" aria-label="One more" disabled={qty >= stock} onClick={() => setQty(qty + 1)}><Plus size={18} /></button>
        </div>
        {stock > 0 ? (
          <div className="f-two">
            <button type="button" className="f-btn" onClick={() => pay(true)}>Pay</button>
            <button type="button" className="f-btn is-quiet" onClick={() => pay(false)}>Card declined</button>
          </div>
        ) : <button type="button" className="f-btn" onClick={() => { setStock(6); setQty(1); setLast('Back in stock') }}>Restock</button>}
      </div>
      <p className="f-read" aria-live="polite"><strong>{last}</strong></p>
      <Sample>A pretend shelf. No real payment is made.</Sample>
    </>
  )
}

/* ── HITA ───────────────────────────────────────────────── */

const SKILLS = ['Node.js', 'REST APIs', 'PostgreSQL', 'Docker', 'CI/CD']

function Score({ value, label }) {
  return (
    <div className="f-score">
      <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" /><circle cx="60" cy="60" r="52" pathLength="100" strokeDasharray={`${value} 100`} /></svg>
      <p aria-live="polite"><strong>{value}</strong><span>{label}</span></p>
    </div>
  )
}

function Match() {
  const [has, setHas] = useState(new Set(SKILLS.slice(0, 3)))
  const missing = SKILLS.length - has.size
  const flip = (s) => { const n = new Set(has); if (!n.delete(s)) n.add(s); setHas(n) }
  return (
    <>
      <Score value={Math.round((has.size / SKILLS.length) * 100)} label={missing ? `${missing} missing` : 'All found'} />
      <ul className="f-skills">{SKILLS.map((s) => <li key={s}><button type="button" aria-pressed={has.has(s)} onClick={() => flip(s)}>{has.has(s) ? <Check size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}{s}</button></li>)}</ul>
      <Sample>Backend developer job. Press a skill to add it to the resume. The real check looks at more than skills.</Sample>
    </>
  )
}

function CodeRun() {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (n === 0 || n === 3) return undefined
    const t = setTimeout(() => setN(n + 1), 450)
    return () => clearTimeout(t)
  }, [n])
  return (
    <>
      <pre className="f-code"><code>{`def has_pair(items, target):
    seen = set()
    for x in items:
        if target - x in seen:
            return True
        seen.add(x)
    return False`}</code></pre>
      <ul className="f-tests" aria-live="polite">{[1, 2, 3].map((t) => <li key={t} className={t <= n ? 'is-on' : ''}>{t <= n ? <Check size={18} aria-hidden="true" /> : <Minus size={18} aria-hidden="true" />}Test {t}{t <= n && <span className="sr"> passed</span>}</li>)}</ul>
      <button type="button" className="f-btn" onClick={() => setN(n === 3 ? 0 : 1)}>{n === 3 ? <RotateCcw size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}{n === 3 ? 'Clear' : 'Run the tests'}</button>
      <Sample>Example problem. The tests are only for show here.</Sample>
    </>
  )
}

/* ── Hirenzo ────────────────────────────────────────────── */

const PARTS = [['Shown experience', 0.5], ['Required skills', 0.35], ['Readable resume', 0.15]]

function Weights() {
  const [v, setV] = useState([80, 60, 90])
  const score = Math.round(PARTS.reduce((s, [, w], i) => s + w * v[i], 0))
  return (
    <>
      <Score value={score} label={score >= 75 ? 'Best fit' : score >= 50 ? 'Moderate fit' : 'Not a fit'} />
      {PARTS.map(([name, w], i) => (
        <label key={name} className="f-range"><span>{name}, counts {w * 100}% <b>{v[i]}</b></span><input type="range" min="0" max="100" step="5" value={v[i]} onChange={(e) => setV(v.map((x, j) => (j === i ? +e.target.value : x)))} /></label>
      ))}
      <Sample>The same weights Hirenzo uses, with a made-up candidate.</Sample>
    </>
  )
}

function Reconnect() {
  const [saved, setSaved] = useState(3)
  const [off, setOff] = useState(false)
  const all = saved === 8
  return (
    <>
      <div className={`f-room${off ? ' is-off' : ''}`} aria-live="polite">
        {off ? <WifiOff size={36} strokeWidth={1.5} aria-hidden="true" /> : <Mic size={36} strokeWidth={1.5} aria-hidden="true" />}
        <strong>{off ? 'Disconnected' : all ? 'Interview finished' : `Question ${saved + 1} of 8`}</strong>
      </div>
      <ol className="f-saved" aria-label={`${saved} of 8 answers saved`}>{Array.from({ length: 8 }, (_, i) => <li key={i} className={i < saved ? 'is-on' : ''}>{i < saved ? <Check size={18} aria-hidden="true" /> : i + 1}</li>)}</ol>
      <div className="f-two">
        {off ? <button type="button" className="f-btn" onClick={() => setOff(false)}>Open the link again</button>
          : all ? <button type="button" className="f-btn" onClick={() => setSaved(0)}>Start again</button>
            : <><button type="button" className="f-btn" onClick={() => setSaved(saved + 1)}>Answer</button><button type="button" className="f-btn is-quiet" onClick={() => setOff(true)}>Cut the connection</button></>}
      </div>
      <p className="f-read"><strong>{saved} {saved === 1 ? 'answer' : 'answers'} safe on the server</strong></p>
    </>
  )
}

const ANSWERS = [['Node.js', 4, 'A slow query doesn’t block the loop, but a heavy calculation does.'], ['System design', 3, 'A token bucket per API key, kept in Redis.'], ['PostgreSQL', 5, 'I checked the query plan before adding the index, and again after.']]

function Quote() {
  const [on, setOn] = useState(1)
  const [skill, score, quote] = ANSWERS[on]
  return (
    <>
      <Choice label="Question" options={ANSWERS.map((a) => a[0])} value={skill} onChange={(s) => setOn(ANSWERS.findIndex((a) => a[0] === s))} />
      <div className="f-quote" aria-live="polite">
        <p className="f-five"><strong>{score}</strong> out of 5</p>
        <div className="f-pips" aria-hidden="true">{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= score ? 'is-on' : ''} />)}</div>
        <blockquote>“{quote}”</blockquote>
      </div>
      <Sample>Example candidate and scores.</Sample>
    </>
  )
}

/* ── Enzo Schools ───────────────────────────────────────── */

const MARKS = ['Present', 'Absent', 'Late']

function Register() {
  const [list, setList] = useState([['Aarav', 0], ['Diya', 0], ['Ishaan', 1], ['Meera', 0], ['Rohan', 2], ['Sara', 0]])
  const count = (s) => list.filter((x) => x[1] === s).length
  return (
    <>
      <p className="f-read" aria-live="polite"><strong>{count(0)} present, {count(1)} absent, {count(2)} late</strong></p>
      <ul className="f-register">
        {list.map(([n, s], i) => <li key={n}><span>{n}</span><button type="button" data-state={s} aria-label={`${n}: ${MARKS[s]}. Change`} onClick={() => setList(list.map((x, j) => (j === i ? [n, (s + 1) % 3] : x)))}>{MARKS[s]}</button></li>)}
      </ul>
      <Sample>Example class. Press a mark to change it.</Sample>
    </>
  )
}

const OTHERS = { 'Ms Rao': '7B', 'Mr Khan': null, 'Ms Iyer': null }

function Timetable() {
  const [teacher, setTeacher] = useState('Ms Rao')
  const busy = OTHERS[teacher]
  return (
    <>
      <div className="f-scroll">
        <table className="f-week f-lessons">
          <thead><tr><th scope="col">6A</th><th scope="col">Mon</th><th scope="col">Tue</th><th scope="col">Wed</th></tr></thead>
          <tbody>
            <tr><th scope="row">09:00</th><td><span>Maths</span></td><td><span>English</span></td><td><span>Science</span></td></tr>
            <tr><th scope="row">09:45</th><td><span>Hindi</span></td><td><span className={busy ? 'is-clash' : 'is-mine'}>Maths</span></td><td><span>Maths</span></td></tr>
            <tr><th scope="row">10:30</th><td colSpan="3"><span className="is-off">Break</span></td></tr>
            <tr><th scope="row">10:45</th><td><span>Science</span></td><td><span>Sports</span></td><td><span>English</span></td></tr>
          </tbody>
        </table>
      </div>
      <p className="f-ask">Who takes Maths on Tuesday at 09:45?</p>
      <Choice label="Teacher" options={Object.keys(OTHERS)} value={teacher} onChange={setTeacher} />
      <p className={`f-read${busy ? ' is-bad' : ''}`} aria-live="polite"><strong>{busy ? `${teacher} teaches ${busy} in this period` : `Saved. ${teacher} is free.`}</strong></p>
      <Sample>Example class.</Sample>
    </>
  )
}

const gradeOf = (p) => (p >= 90 ? 'A+' : p >= 75 ? 'A' : p >= 60 ? 'B' : p >= 40 ? 'C' : 'D')

function Marks() {
  const [m, setM] = useState([['Maths', 82], ['Science', 74], ['English', 91]])
  const total = m.reduce((s, x) => s + x[1], 0)
  const pct = Math.round((total / m.length) * 10) / 10
  return (
    <>
      <div className="f-card" aria-live="polite"><div><span>Total</span><strong>{total} of {m.length * 100}</strong></div><div><span>Percentage</span><strong>{pct}%</strong></div><div><span>Grade</span><strong>{gradeOf(pct)}</strong></div></div>
      {m.map(([s, v], i) => <label key={s} className="f-range"><span>{s} <b>{v}</b></span><input type="range" min="0" max="100" value={v} onChange={(e) => setM(m.map((x, j) => (j === i ? [s, +e.target.value] : x)))} /></label>)}
      <Sample>Example student and grading scale. Change a mark and the rest follows.</Sample>
    </>
  )
}

const STOPS = [['Lake Road', '07:10', 9], ['Old Market', '07:22', 14], ['Station', '07:35', 11], ['School', '07:50', 0]]

function Bus() {
  const [at, setAt] = useState(0)
  const on = STOPS.slice(0, at + 1).reduce((n, s) => n + s[2], 0)
  const school = at === STOPS.length - 1
  return (
    <>
      <p className="f-read" aria-live="polite"><strong>{school ? `${on} students at school` : `${on} of 40 seats taken`}</strong></p>
      <div className="f-seats" aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <i key={i} className={i < on ? 'is-on' : ''} />)}</div>
      <ol className="f-stops">{STOPS.map(([name, t, n], i) => <li key={name} className={i <= at ? 'is-on' : ''}><button type="button" aria-pressed={i === at} onClick={() => setAt(i)}><span>{t}</span><strong>{name}</strong><em>{n ? `${n} riders` : 'Arrive'}</em></button></li>)}</ol>
      <Sample>Example route. Press a stop to move the bus.</Sample>
    </>
  )
}

const FIGURES = { Pairs, Merge, Roles, Path, Evidence, Talk, Shift, Health, Tickets, Week, Split, Order, Match, CodeRun, Weights, Reconnect, Quote, Register, Timetable, Marks, Bus }

export default function Figure({ show: [kind, props], label }) {
  const Show = FIGURES[kind]
  return <figure className={`fig fig-${kind.toLowerCase()}`} aria-label={label}><Show {...props} /></figure>
}
