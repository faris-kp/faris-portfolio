import { useEffect, useRef, useState, type FormEvent } from 'react'
import { EXPERIENCE_BULLETS, PROFILE, PROJECTS, SKILL_GROUPS } from './data/portfolio'
import ChatWidget from './components/ChatWidget'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('faris-theme')
    return saved === 'light' ? 'light' : 'dark'
  })
  const [copied, setCopied] = useState<string | null>(null)

  // Contact form
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [hpCheck, setHpCheck] = useState('')
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState<{ text: string; isError: boolean } | null>(null)
  const submittingRef = useRef(false)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('faris-theme', theme)
  }, [theme])

  useEffect(() => {
    if (!status || status.isError) return
    const timer = window.setTimeout(() => setStatus(null), 5000)
    return () => window.clearTimeout(timer)
  }, [status])

  async function copyValue(label: string, val: string) {
    await navigator.clipboard.writeText(val)
    setCopied(label)
    setTimeout(() => setCopied(null), 1600)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (submittingRef.current) return
    submittingRef.current = true
    setSending(true)
    setStatus(null)
    try {
      const res = await fetch(`${API_BASE_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message, hpCheck }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Request failed')
      setStatus({ text: data.message, isError: false })
      setName('')
      setEmail('')
      setMessage('')
    } catch (err) {
      setStatus({
        text: err instanceof Error ? err.message : 'Unable to reach .NET API',
        isError: true,
      })
    } finally {
      submittingRef.current = false
      setSending(false)
    }
  }

  return (
    <div className="shell">
      <div className="bg-orb orb-1" aria-hidden="true" />
      <div className="bg-orb orb-2" aria-hidden="true" />

      <header className="topbar-wrap">
        <nav className="topbar" aria-label="Primary navigation">
          <a href="#top" className="brand">
            <span className="brand-dot" />
            <span>faris.dev</span>
          </a>

          <div className="nav-links">
            <a className="nav-link" href="#projects">Projects</a>
            <a className="nav-link" href="#stack">Stack</a>
            <a className="nav-link" href="#experience">Experience</a>
            <a className="nav-link" href="#contact">Contact</a>
          </div>

          <div className="nav-actions">
            <a className="btn-cv" href={PROFILE.resumeUrl} download="FarisKp_Resume.pdf">
              <span className="cv-text">Resume</span>
              <span aria-hidden="true">↓</span>
            </a>
            <button
              type="button"
              className="btn-icon"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? '☀' : '☾'}
            </button>
          </div>
        </nav>
      </header>

      <main className="container" id="top">
        {/* Bento Hero */}
        <section className="bento-hero">
          <div className="tile">
            <div className="status-pill">
              <span className="brand-dot" />
              <span>AVAILABLE • .NET &amp; REACT ENGINEER</span>
            </div>
            <h1 className="hero-title">
              Hi, I&apos;m <span className="gradient-text">Faris KP</span>.
            </h1>
            <p className="hero-desc">
              Software Engineer with nearly 3 years of experience building scalable enterprise web apps,
              RESTful APIs, background services, and Azure cloud workflows with{' '}
              <strong>.NET (Core, 8, 10)</strong>, <strong>React</strong>, <strong>TypeScript</strong>, and{' '}
              <strong>MS SQL Server</strong>.
            </p>
            <div className="cta-row">
              <a className="btn-primary" href="#contact">
                Let&apos;s Talk ↗
              </a>
              <a className="btn-ghost" href={PROFILE.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
              <a className="btn-ghost" href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </div>
          </div>

          <aside className="tile identity-card">
            <div>
              <p className="sec-eyebrow">// DEVELOPER SNAPSHOT</p>
              <h2 style={{ fontSize: '1.25rem', marginBottom: 6 }}>Identity &amp; Stack</h2>
              <p className="repo-desc">
                Open to full-stack &amp; backend roles in India and the GCC.
              </p>
            </div>
            <div className="stat-grid">
              <div className="stat-box">
                <div className="stat-label">Experience</div>
                <div className="stat-value">~3 Years</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">Primary</div>
                <div className="stat-value">.NET / React</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">Cloud</div>
                <div className="stat-value">Azure / Docker</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">Location</div>
                <div className="stat-value">Kerala, IN</div>
              </div>
            </div>
          </aside>
        </section>

        {/* Curated Featured Projects */}
        <section id="projects">
          <div className="sec-head">
            <div>
              <p className="sec-eyebrow">// FEATURED ARCHITECTURE</p>
              <h2 className="sec-title">Selected Projects</h2>
            </div>
            <a className="btn-ghost" href={PROFILE.github} target="_blank" rel="noreferrer">
              GitHub Profile ↗
            </a>
          </div>
        </section>

        <section className="two-col">
          <article className="tile repo-card">
            <div>
              <p className="sec-eyebrow">MICROSERVICES • 2026</p>
              <h3 style={{ marginBottom: 8 }}>{PROJECTS[0].title}</h3>
              <p className="repo-desc">{PROJECTS[0].summary}</p>
            </div>
            <div className="pill-wrap">
              {PROJECTS[0].tech.map((t) => (
                <span className="pill" key={t}>{t}</span>
              ))}
            </div>
          </article>

          <article className="tile repo-card">
            <div>
              <p className="sec-eyebrow">FULL-STACK • 2026</p>
              <h3 style={{ marginBottom: 8 }}>Developer Portfolio &amp; .NET 10 API</h3>
              <p className="repo-desc">
                Personal portfolio built with React, TypeScript, and a rate-limited .NET 10 Web API featuring
                strict CORS, security headers, Docker packaging, and GitHub Actions CI/CD.
              </p>
            </div>
            <div className="pill-wrap">
              <span className="pill">React</span>
              <span className="pill">TypeScript</span>
              <span className="pill">.NET 10</span>
              <span className="pill">Docker</span>
              <span className="pill">GitHub Actions</span>
            </div>
          </article>
        </section>

        {/* Tech Stack Bento */}
        <section id="stack">
          <p className="sec-eyebrow">// CAPABILITIES</p>
          <h2 className="sec-title">Technical Stack</h2>
        </section>

        <section className="two-col">
          {SKILL_GROUPS.map((group) => (
            <article className="tile" key={group.spec}>
              <p className="sec-eyebrow">{group.spec}</p>
              <h3 style={{ marginBottom: 6 }}>{group.title}</h3>
              <p className="repo-desc" style={{ marginBottom: 14 }}>{group.description}</p>
              <div className="pill-wrap">
                {group.skills.map((skill) => (
                  <span className="pill" key={skill}>{skill}</span>
                ))}
              </div>
            </article>
          ))}
        </section>

        {/* Experience (NDA-safe summary) & Education */}
        <section id="experience">
          <p className="sec-eyebrow">// CAREER</p>
          <h2 className="sec-title">Experience &amp; Education</h2>
        </section>

        <section className="two-col">
          <article className="tile">
            <p className="sec-eyebrow">FEB 2024 – PRESENT</p>
            <h3>Software Engineer — RM India</h3>
            <ul className="exp-list">
              {EXPERIENCE_BULLETS.map((bullet) => (
                <li key={bullet}>
                  <span className="exp-dot">•</span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="tile" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
            <div>
              <p className="sec-eyebrow">2020 – 2023</p>
              <h3 style={{ marginBottom: 6 }}>B.Tech in Computer Science &amp; Engineering</h3>
              <p className="repo-desc">APJ Abdul Kalam Technological University, Kerala</p>
            </div>
            <div className="stat-box">
              <p className="sec-eyebrow" style={{ marginBottom: 8 }}>CERTIFICATIONS</p>
              <ul className="exp-list" style={{ marginTop: 0 }}>
                <li>
                  <span className="exp-dot">•</span>
                  <span>Azure DevOps for .NET Developer – Udemy</span>
                </li>
                <li>
                  <span className="exp-dot">•</span>
                  <span>.NET Core Microservices: The Complete Guide – Udemy</span>
                </li>
                <li>
                  <span className="exp-dot">•</span>
                  <span>.NET Core MVC: The Complete Guide [.NET 8] – Udemy</span>
                </li>
              </ul>
            </div>
          </article>
        </section>

        {/* Contact */}
        <section id="contact">
          <p className="sec-eyebrow">// CONNECT</p>
          <h2 className="sec-title">Get in Touch</h2>
        </section>

        <section className="two-col">
          <div className="tile" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="stat-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div>
                <div className="stat-label">Email</div>
                <div className="stat-value" style={{ fontSize: '0.95rem' }}>{PROFILE.email}</div>
              </div>
              <button type="button" className="btn-ghost" onClick={() => copyValue('email', PROFILE.email)}>
                {copied === 'email' ? 'Copied!' : 'Copy'}
              </button>
            </div>

            <div className="stat-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div>
                <div className="stat-label">Phone</div>
                <div className="stat-value" style={{ fontSize: '0.95rem' }}>{PROFILE.phone}</div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn-ghost" onClick={() => copyValue('phone', PROFILE.phoneRaw)}>
                  {copied === 'phone' ? 'Copied!' : 'Copy'}
                </button>
                <a className="btn-ghost" href={`tel:${PROFILE.phoneRaw}`}>Call</a>
              </div>
            </div>

            <div className="stat-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div>
                <div className="stat-label">WhatsApp</div>
                <div className="stat-value" style={{ fontSize: '0.95rem' }}>{PROFILE.whatsapp}</div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn-ghost" onClick={() => copyValue('whatsapp', PROFILE.whatsappRaw)}>
                  {copied === 'whatsapp' ? 'Copied!' : 'Copy'}
                </button>
                <a className="btn-ghost" href={PROFILE.whatsappUrl} target="_blank" rel="noreferrer">Chat ↗</a>
              </div>
            </div>

            <a className="btn-primary" style={{ justifyContent: 'center' }} href={PROFILE.resumeUrl} download="FarisKp_Resume.pdf">
              Download Resume (PDF) ↓
            </a>
          </div>

          <form className="tile form-stack" onSubmit={handleSubmit}>
            <p className="sec-eyebrow">DIRECT MESSAGE</p>
            <input type="text" placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <input type="email" placeholder="Your Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input
              type="text"
              name="hp_check_field"
              value={hpCheck}
              onChange={(e) => setHpCheck(e.target.value)}
              tabIndex={-1}
              autoComplete="new-password"
              aria-hidden="true"
              style={{ position: 'absolute', left: '-9999px', opacity: 0, height: 0, width: 0 }}
            />
            <textarea rows={4} placeholder="Your Message..." value={message} onChange={(e) => setMessage(e.target.value)} required />
            <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start' }} disabled={sending}>
              {sending ? 'Sending...' : 'Send Message ↗'}
            </button>
            {status && <p className={`status-text ${status.isError ? 'error' : ''}`}>{status.text}</p>}
          </form>
        </section>
      </main>

      <footer className="footer">
        <span>© {new Date().getFullYear()} Faris KP • React + TypeScript + .NET 10</span>
        <span>Built for speed, clarity &amp; security</span>
      </footer>

      <ChatWidget />
    </div>
  )
}
