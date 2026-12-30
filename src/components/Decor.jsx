import { useEffect, useRef, useState } from 'react'
import { Heart, Volume2, VolumeX, X } from 'lucide-react'

export function MusicControl({ active, muted, onToggle }) {
  const label = active ? (muted ? 'Turn music on' : 'Mute music') : (muted ? 'Music is muted; turn it on after READY' : 'Music starts with READY')
  return (
    <button className="music-toggle" type="button" onClick={onToggle} aria-label={label} title={label}>
      {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
      <span>{active && !muted ? 'Music on' : 'Music'}</span>
    </button>
  )
}

export function Sprinkle({ count = 18, className = '' }) {
  const bits = Array.from({ length: count }, (_, i) => ({
    left: `${(i * 47 + 9) % 100}%`, delay: `${(i % 9) * -0.43}s`, duration: `${5.5 + (i % 5)}s`, size: `${7 + (i % 4) * 2}px`,
  }))
  return <div className={`sprinkle ${className}`} aria-hidden="true">{bits.map((style, i) => <i key={i} style={style}><Heart fill="currentColor" /></i>)}</div>
}

export function SectionHeading({ number, eyebrow, title, subtitle }) {
  return <header className="section-heading" data-reveal><p className="eyebrow"><span>{number}</span> {eyebrow}</p><h2>{title}</h2><p>{subtitle}</p></header>
}

export function PhotoViewer({ photo, onClose }) {
  const closeRef = useRef(null)
  useEffect(() => {
    closeRef.current?.focus()
    const onKey = event => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])
  if (!photo) return null
  return <div className="photo-modal" role="dialog" aria-modal="true" aria-label={photo.title} onClick={onClose}>
    <button className="modal-close" type="button" onClick={onClose} ref={closeRef} aria-label="Close photo"><X /></button>
    <figure className="photo-modal__card" onClick={event => event.stopPropagation()}>
      <img src={photo.image} alt={photo.title} /><figcaption><h3>{photo.title}</h3><p>{photo.caption}</p></figcaption>
    </figure>
  </div>
}

export function useScrollReveal(deps = []) {
  const [ready, setReady] = useState(false)
  const [revision, setRevision] = useState(0)
  useEffect(() => { setReady(true); setRevision(value => value + 1) }, deps)
  useEffect(() => {
    if (!ready) return
    const nodes = document.querySelectorAll('[data-reveal]')
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target) }
    }), { threshold: 0.12, rootMargin: '0px 0px -24px 0px' })
    nodes.forEach(node => observer.observe(node))
    return () => observer.disconnect()
  }, [ready, revision])
}
