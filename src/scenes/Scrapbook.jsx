import { useCallback, useEffect, useState } from 'react'
import { Heart, Sparkles, ArrowDown, Star, MailOpen, RotateCcw } from 'lucide-react'
import { config } from '../data/config'
import { memories } from '../data/memories'
import { timeline } from '../data/timeline'
import { wishes } from '../data/wishes'
import { letter } from '../data/letter'
import { PhotoViewer, SectionHeading, Sprinkle, useScrollReveal } from '../components/Decor'
import ForeverScene from './ForeverScene'

const navItems = [
  { id: 'memories', label: 'Memories' },
  { id: 'timeline', label: 'Our timeline' },
  { id: 'wish-jar', label: 'Wish jar' },
]

function MemoryGallery({ onOpen }) {
  return <div className="memory-grid">{memories.map((memory, index) => <article className={`memory-card memory-${memory.size}`} key={memory.title} data-reveal style={{ '--tilt': `${[-2.4, 2, -1.2, 2.4, -2, 1.4, 2, -1.8, 1.7, -1.1][index]}deg`, '--delay': `${index * 45}ms` }}>
    <span className="paper-tape" aria-hidden="true"/><span className="memory-scribble" aria-hidden="true">{index % 3 === 0 ? '♡' : index % 3 === 1 ? '✦' : '✿'}</span>
    <button className="memory-image-button" type="button" onClick={() => onOpen(memory)} aria-label={`View ${memory.title}`}><img src={memory.image} alt={memory.title} loading="lazy"/><span className="zoom-hint">open memory ↗</span></button>
    <div className="memory-caption"><span>{memory.date}</span><h3>{memory.title}</h3><p>{memory.caption}</p></div>
  </article>)}</div>
}

function Timeline() {
  return <ol className="timeline-list">{timeline.map((item, index) => <li className={`timeline-item${item.highlight ? ' timeline-highlight' : ''}`} key={item.title} data-reveal style={{ '--delay': `${index * 90}ms` }}>
    <span className="timeline-node"><Heart size={14} fill="currentColor"/></span>
    <article className="timeline-card"><div className="timeline-photo"><img src={item.image} alt="" loading="lazy"/><span className="timeline-date">{item.date}</span></div><div className="timeline-copy"><span className="timeline-index">chapter {String(index + 1).padStart(2, '0')}</span><h3>{item.title}</h3><p>{item.text}</p></div></article>
  </li>)}</ol>
}

function WishJar() {
  const [remaining, setRemaining] = useState(() => wishes.map((_, index) => index))
  const [picked, setPicked] = useState(null)
  const [discovered, setDiscovered] = useState(0)
  const [shake, setShake] = useState(false)

  const draw = () => {
    const pool = remaining.length ? remaining : wishes.map((_, index) => index)
    const choice = pool[Math.floor(Math.random() * pool.length)]
    const next = pool.filter(index => index !== choice)
    setRemaining(next)
    setPicked(choice)
    setDiscovered(value => value >= wishes.length ? 1 : value + 1)
    setShake(true)
    window.setTimeout(() => setShake(false), 650)
  }

  return <div className="wish-layout">
    <button type="button" className={`jar-button${shake ? ' jar-shake' : ''}`} onClick={draw} aria-label="Pick a wish from the jar">
      <span className="jar-lid"/><span className="jar-neck"/><span className="jar-body"><i className="jar-glint"/><span className="jar-heart jar-heart-a">♥</span><span className="jar-heart jar-heart-b">♡</span><span className="jar-heart jar-heart-c">♥</span><span className="jar-heart jar-heart-d">✦</span><span className="jar-label">wishes<br/>for you</span>{[0,1,2,3,4].map((n)=><i key={n} className={`jar-note jar-note-${n+1}`}/>)}</span>
    </button>
    <div className="wish-panel" data-reveal>
      <p className="wish-panel-kicker"><Sparkles size={15}/> a tiny bit of magic</p>
      <h3>Make a little wish, <em>Jaanu!</em> <span>💗</span></h3>
      <p className="wish-prompt">There are ten little wishes tucked in here. Tap the jar and see what finds you.</p>
      <div className={`wish-slip${picked !== null ? ' wish-slip-open' : ''}`} aria-live="polite" key={picked ?? 'empty'}>
        {picked === null ? <span className="wish-slip-placeholder">Your first little wish is waiting…</span> : <><span className="wish-mark">“</span><p>{wishes[picked]}</p><span className="wish-mark wish-mark-end">”</span></>}
      </div>
      <button className="primary-button wish-button" type="button" onClick={draw}>{picked === null ? 'PICK A WISH' : remaining.length ? 'PICK ANOTHER' : 'START A NEW ROUND'} <span>✧</span></button>
      <div className="wish-counter"><span className="counter-dots">{wishes.map((_, index) => <i key={index} className={index < discovered ? 'found' : ''}/>)}</span><span>{discovered} of {wishes.length} wishes discovered</span></div>
      {remaining.length === 0 && discovered > 0 && <button className="reset-wishes" type="button" onClick={() => { setRemaining(wishes.map((_, index) => index)); setDiscovered(0); setPicked(null) }}><RotateCcw size={13}/> start over anytime</button>}
    </div>
  </div>
}

function LoveLetter() {
  const [open, setOpen] = useState(false)
  return <div className={`letter-wrap${open ? ' letter-open' : ''}`} data-reveal>
    <button className="envelope" type="button" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-controls="love-letter-content"><span className="envelope-back"/><span className="envelope-paper"><MailOpen size={23}/><span>for {config.nickname}</span></span><span className="envelope-front"/><span className="envelope-flap"/><span className="wax-seal"><Heart size={18} fill="currentColor"/></span></button>
    <button className="envelope-hint" type="button" onClick={() => setOpen(value => !value)} aria-controls="love-letter-content">{open ? 'Fold the note away' : 'A last little note, sealed just for you'}</button>
    <article className="love-letter-paper" id="love-letter-content" aria-hidden={!open}>
      <div className="letter-paper-top"><span>THE 21ST CHAPTER</span><span>✦</span></div>
      <p className="letter-greeting">{letter.greeting}</p>
      {letter.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      <p className="letter-closing">{letter.closing}</p><p className="letter-signature">{letter.signature}</p>
      <span className="letter-heart-doodle">♡</span>
    </article>
  </div>
}

export default function Scrapbook({ onYes }) {
  const [activeSection, setActiveSection] = useState('memories')
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const closePhoto = useCallback(() => setSelectedPhoto(null), [])
  useScrollReveal([selectedPhoto])

  useEffect(() => {
    const sections = navItems.map(item => document.getElementById(item.id)).filter(Boolean)
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) setActiveSection(entry.target.id) }), { rootMargin: '-25% 0px -65% 0px' })
    sections.forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return <main className="scrapbook-page">
    <header className="scrapbook-hero">
      <div className="scrapbook-hero-paper"><span className="hero-sticker hero-sticker-one">✿</span><span className="hero-sticker hero-sticker-two">♡</span><span className="hero-kicker"><span className="tiny-star">✦</span> a little archive of us</span><h1>Our <em>scrapbook</em></h1><p>{config.scrapbookIntro}</p><a className="hero-scroll" href="#memories">turn the page <ArrowDown size={15}/></a><div className="hero-chapter">CHAPTER<br/><strong>21</strong></div></div>
      <div className="hero-side-note">a collection of<br/>little lovely things<br/><span>♡</span></div>
    </header>
    <nav className="scrapbook-nav" aria-label="Scrapbook sections">{navItems.map((item, index) => <a href={`#${item.id}`} key={item.id} className={activeSection === item.id ? 'active' : ''}><span>0{index+1}</span>{item.label}</a>)}</nav>

    <section className="scrap-section memories-section" id="memories">
      <SectionHeading number="01" eyebrow="the keepsake drawer" title="Memories worth keeping" subtitle="A few little placeholders for the real moments you’ll add here." />
      <MemoryGallery onOpen={setSelectedPhoto}/>
      <div className="section-aside"><span>pinned with love</span><span>♡</span></div>
    </section>

    <section className="scrap-section timeline-section" id="timeline">
      <div className="timeline-paper"><SectionHeading number="02" eyebrow="how the pages turn" title="Our timeline" subtitle="Sample prompts only — add your own real milestones and dates here."/><Timeline/><div className="timeline-end">and the story keeps going <Heart size={16} fill="currentColor"/></div></div>
    </section>

    <section className="scrap-section wish-section" id="wish-jar">
      <SectionHeading number="03" eyebrow="a pocketful of hope" title="The wish jar" subtitle="Ten little notes, waiting for the right moment to find you."/><WishJar/>
    </section>

    <ForeverScene onYes={onYes}/>

    <section className="scrap-section letter-section" id="letter">
      <SectionHeading number="04" eyebrow="before you go" title="One last little thing" subtitle="There’s something tucked inside this envelope for you."/><LoveLetter/>
    </section>
    <footer className="scrap-footer"><span>made with a full heart</span><Heart size={15} fill="currentColor"/><span>for {config.nickname} · {config.age}</span><span className="footer-stars"><Star size={13} fill="currentColor"/> ✦ <Star size={13} fill="currentColor"/></span></footer>
    <Sprinkle count={8} className="scrap-sprinkle"/>
    <PhotoViewer photo={selectedPhoto} onClose={closePhoto}/>
  </main>
}
