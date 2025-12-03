import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

type SectionId = 'specialites' | 'realisations' | 'about' | 'contact'

function useParallax(multiplier: number) {
  const ref = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const onScroll = () => {
      const y = window.scrollY
      element.style.transform = `translate3d(0, ${y * multiplier}px, 0)`
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [multiplier])
  return ref
}

// removed mouse parallax for stability

function useActiveSection(sectionIds: SectionId[]) {
  const [active, setActive] = useState<SectionId>('specialites')
  useEffect(() => {
    const observers: IntersectionObserver[] = []
    sectionIds.forEach((id) => {
      const el = document.getElementById(id)
      if (!el) return
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) setActive(id)
          })
        },
        { rootMargin: '-40% 0px -55% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] }
      )
      obs.observe(el)
      observers.push(obs)
    })
    return () => observers.forEach((o) => o.disconnect())
  }, [sectionIds])
  return active
}

function Nav({ active }: { active: SectionId }) {
  const links: { id: SectionId; label: string }[] = useMemo(
    () => [
      { id: 'specialites', label: 'Mes spécialités' },
      { id: 'realisations', label: 'Mes réalisations' },
      { id: 'about', label: 'Qui suis-je ?' },
      { id: 'contact', label: 'Contact' },
    ],
    []
  )
  return (
    <nav className="nav">
      <div className="container nav-inner">
        <a href="#top" className="brand">Camille<span className="dot">.</span>SIMON</a>
        <div className="nav-links">
          {links.map((l) => (
            <a key={l.id} href={`#${l.id}`} className={active === l.id ? 'active' : ''}>
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  )
}

function Hero({ bubbleTargetRef }: { bubbleTargetRef?: React.RefObject<HTMLDivElement | null> }) {
  const layerBack = useParallax(-0.05)
  const layerFront = useParallax(-0.12)
  const headerRef = useRef<HTMLElement | null>(null)
  const bubbleARef = useRef<HTMLDivElement | null>(null)
  const bubbleBRef = useRef<HTMLDivElement | null>(null)
  const bubbleCRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = headerRef.current
    if (!el) return
    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = (e.clientX - cx) / rect.width // ~ -0.5..0.5
      const dy = (e.clientY - cy) / rect.height
      const apply = (node: HTMLDivElement | null, fx: number, fy: number) => {
        if (!node) return
        node.style.transform = `translate3d(${(dx * fx).toFixed(2)}px, ${(dy * fy).toFixed(2)}px, 0)`
      }
      apply(bubbleARef.current, -40, -30)
      apply(bubbleBRef.current, 30, 24)
      apply(bubbleCRef.current, -20, 16)
    }
    const onLeave = () => {
      ;[bubbleARef.current, bubbleBRef.current, bubbleCRef.current].forEach((n) => {
        if (n) n.style.transform = 'translate3d(0,0,0)'
      })
    }
    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    return () => {
      el.removeEventListener('mousemove', onMove)
      el.removeEventListener('mouseleave', onLeave)
    }
  }, [])
  return (
    <header className="hero" id="top" ref={headerRef}>
      <div ref={layerBack} aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div ref={bubbleARef} style={{ position: 'absolute', top: 80, left: '10%', width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle at 30% 30%, rgba(255,61,110,0.5), transparent 60%)', willChange: 'transform' }} />
        <div ref={bubbleBRef} style={{ position: 'absolute', bottom: 120, right: '8%', width: 280, height: 280, borderRadius: '50%', background: 'radial-gradient(circle at 30% 30%, rgba(16,215,209,0.45), transparent 60%)', willChange: 'transform' }} />
      </div>
      <div className="container">
        <h1>
          Graphiste, Motion Designer<br />
          et Directrice Artistique
        </h1>
        <p className="subtitle">Je conçois des identités visuelles, des expériences animées et des campagnes audacieuses.</p>
        <div className="cta-row">
          <a className="btn primary" href="#realisations">Voir mes réalisations</a>
          <a className="btn" href="#contact">Me contacter</a>
        </div>
      </div>
      <div ref={layerFront} aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div ref={(node: HTMLDivElement | null) => {
          if (bubbleTargetRef && 'current' in bubbleTargetRef) {
            bubbleTargetRef.current = node
          }
          bubbleCRef.current = node
        }} style={{ position: 'absolute', top: 140, right: '26%', width: 120, height: 120, borderRadius: '50%', background: 'radial-gradient(circle at 40% 40%, rgba(124,77,255,0.55), transparent 60%)', willChange: 'transform' }} />
      </div>
    </header>
  )
}

function Section({ id, title, lead, children }: { id: SectionId; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="section">
      <div className="container">
        <h2>{title}</h2>
        {lead ? <p className="lead">{lead}</p> : null}
        {children}
      </div>
    </section>
  )
}

function Specialites() {
  return (
    <Section id="specialites" title="Mes spécialités" lead="Direction artistique, design d'identité, motion design et assets social media.">
      <div className="grid">
        <div className="card" style={{ gridColumn: 'span 4' }}>
          <h3>Direction artistique</h3>
          <p>Concepts forts, lignes créatives, moodboards et storytelling visuel.</p>
        </div>
        <div className="card" style={{ gridColumn: 'span 4' }}>
          <h3>Identité & Branding</h3>
          <p>Logotypes, chartes, guidelines et systèmes graphiques vivants.</p>
        </div>
        <div className="card" style={{ gridColumn: 'span 4' }}>
          <h3>Motion Design</h3>
          <p>Animation 2D/3D, reveal produits, génériques et assets réseaux.</p>
        </div>
      </div>
    </Section>
  )
}

// removed previous horizontal carousel implementation (replaced by fullscreen scroller)

function WipeCarousel() {
  const projects = useMemo(() => ([
    { title: 'Campagne launch — Motion', desc: 'Direction artistique et animation 2D/3D pour lancement produit.', src: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?q=80&w=1600&auto=format&fit=crop', bg: '#0b0f1a' },
    { title: 'Identité — Branding', desc: 'Système visuel et guidelines pour une marque tech.', src: 'https://images.unsplash.com/photo-1526498460520-4c246339dccb?q=80&w=1600&auto=format&fit=crop', bg: '#1a1023' },
    { title: 'Typo animée', desc: 'Explorations typographiques animées pour social.', src: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1600&auto=format&fit=crop', bg: '#101a15' },
    { title: 'Packaging', desc: 'Mise en scène produit et textures, rendu haute-fidélité.', src: 'https://images.unsplash.com/photo-1545235617-9465d2a55698?q=80&w=1600&auto=format&fit=crop', bg: '#1a1410' },
  ]), [])

  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const wipeRef = useRef<HTMLDivElement | null>(null)
  const [scrollLen, setScrollLen] = useState(0)
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const measure = () => {
      const vw = window.innerWidth
      const totalWidth = projects.length * vw
      setScrollLen(Math.max(totalWidth - vw, 0))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [projects.length])

  useEffect(() => {
    const wrapper = wrapperRef.current
    const track = trackRef.current
    const wipe = wipeRef.current
    if (!wrapper || !track) return
    const onScroll = () => {
      const rect = wrapper.getBoundingClientRect()
      const start = Math.max(-rect.top, 0)
      const scrolled = Math.min(start, scrollLen)
      track.style.transform = `translate3d(${-scrolled}px, 0, 0)`

      const vw = window.innerWidth
      const exactIndex = scrolled / (vw || 1)
      const baseIndex = Math.floor(exactIndex)
      const frac = exactIndex - baseIndex
      const nextIndex = Math.min(baseIndex + 1, projects.length - 1)
      setActiveIndex(frac < 0.5 ? baseIndex : nextIndex)

      if (wipe) {
        const translate = 120 - frac * 240 // 120% -> -120%
        wipe.style.transform = `translateX(${translate}%) skewX(-8deg)`
        wipe.style.background = `linear-gradient(100deg, ${projects[nextIndex].bg} 0%, ${projects[nextIndex].bg} 60%, rgba(255,255,255,0.15) 61%, ${projects[nextIndex].bg} 62%, ${projects[nextIndex].bg} 100%)`
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [scrollLen, projects])

  return (
    <div className="wscroll" ref={wrapperRef} style={{ height: `calc(100vh + ${scrollLen}px)` }}>
      <div className="wsticky">
        <div className="wbg" style={{ backgroundColor: projects[activeIndex]?.bg }} />
        <div className="wwipe" ref={wipeRef} />
        <div className="wtrack" ref={trackRef}>
          {projects.map((p, i) => (
            <div key={i} className="wpanel">
              <div className="fslide">
                <div className="fimg">
                  <img src={p.src} alt={p.title} />
                </div>
                <div className="ftext">
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Realisations() {
  return (
    <Section id="realisations" title="Mes réalisations" lead="Sélection de projets — motion, identité et campagnes.">
      <WipeCarousel />
    </Section>
  )
}

function About() {
  return (
    <Section id="about" title="Qui suis-je ?" lead="Je m'appelle Camille SIMON, je conçois des univers visuels vibrants et animés.">
      <div className="about">
        <div className="portrait" />
        <div>
          <p>
            Graphiste et Motion Designer basée à Paris, j'accompagne marques, studios et agences
            sur des projets d'identité, d'animation et de direction artistique. Mon approche est
            colorée, énergique et centrée utilisateur.
          </p>
          <p>
            Disponible pour missions freelance, collaborations studio et projets ambitieux.
          </p>
        </div>
      </div>
    </Section>
  )
}

function Contact() {
  return (
    <Section id="contact" title="Contact" lead="Parlez-moi de votre projet.">
      <div className="contact">
        <form action="https://formspree.io/f/yourFormId" method="POST" data-reveal>
          <div className="field">
            <label htmlFor="name">Nom</label>
            <input className="input" id="name" name="name" type="text" required />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input className="input" id="email" name="email" type="email" required />
          </div>
          <div className="field">
            <label htmlFor="message">Message</label>
            <textarea className="textarea" id="message" name="message" required />
          </div>
          <button className="btn primary submit" type="submit">Envoyer</button>
        </form>
      </div>
    </Section>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container">© {new Date().getFullYear()} Camille SIMON — Tous droits réservés.</div>
    </footer>
  )
}

function App() {
  const sectionIds: SectionId[] = ['specialites', 'realisations', 'about', 'contact']
  const active = useActiveSection(sectionIds)
  const heroBubbleRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const onClick = (e: Event) => {
      const target = e.target as HTMLElement
      if (target.tagName === 'A') {
        const href = (target as HTMLAnchorElement).getAttribute('href')
        if (href && href.startsWith('#')) {
          e.preventDefault()
          const el = document.querySelector(href)
          el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  return (
    <>
      <Nav active={active} />
      <Hero bubbleTargetRef={heroBubbleRef} />
      <BubbleScrollTransition sourceRef={heroBubbleRef} />
      <Specialites />
      <Realisations />
      <About />
      <Contact />
      <Footer />
    </>
  )
}

function BubbleScrollTransition({ sourceRef }: { sourceRef: React.RefObject<HTMLDivElement | null> }) {
  const bubbleRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const src = sourceRef.current
    const bub = bubbleRef.current
    const hero = document.getElementById('top')
    if (!src || !bub || !hero) return
    let afterApplied = false

    const computeTargetScale = () => {
      const rect = src.getBoundingClientRect()
      const radius = rect.width / 2
      const cx = rect.left + radius
      const cy = rect.top + radius
      const corners = [
        { x: 0, y: 0 },
        { x: window.innerWidth, y: 0 },
        { x: 0, y: window.innerHeight },
        { x: window.innerWidth, y: window.innerHeight },
      ]
      const maxDist = Math.max(
        ...corners.map((c) => Math.hypot(c.x - cx, c.y - cy))
      )
      return Math.max(maxDist / radius, 1)
    }

    const updateBubbleBase = () => {
      const rect = src.getBoundingClientRect()
      const radius = rect.width / 2
      const cx = rect.left + radius
      const cy = rect.top + radius
      bub.style.setProperty('--bx', `${cx}px`)
      bub.style.setProperty('--by', `${cy}px`)
      bub.style.setProperty('--br', `${radius}px`)
    }

    const onScroll = () => {
      const heroRect = hero.getBoundingClientRect()
      const start = Math.max(-heroRect.bottom + 60, 0) // start just after hero leaves
      const duration = window.innerHeight * 0.9
      const t = Math.min(start / (duration || 1), 1)
      const ease = t * (2 - t)
      const scale = 1 + (computeTargetScale() - 1) * ease
      bub.style.transform = `translate(calc(var(--bx) - 50vw), calc(var(--by) - 50vh)) translate(-50%, -50%) scale(${scale})`
      bub.style.opacity = t > 0 && t < 1 ? '1' : '0'

      if (t >= 1 && !afterApplied) {
        document.body.classList.add('after-hero')
        afterApplied = true
      }
      if (t < 1 && afterApplied) {
        document.body.classList.remove('after-hero')
        afterApplied = false
      }
    }

    updateBubbleBase()
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', updateBubbleBase)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', updateBubbleBase)
    }
  }, [sourceRef])

  return (
    <div ref={bubbleRef} className="scroll-bubble" aria-hidden />
  )
}

export default App
