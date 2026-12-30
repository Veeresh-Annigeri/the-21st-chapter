import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ArrowUp, Sparkles } from 'lucide-react'
import { config } from '../data/config'
import { assetPath } from '../data/assetPath'
import { Sprinkle } from '../components/Decor'

const HEART_PATH = 'M50 88C40 79 8 57 8 32 8 17 18 8 31 8c9 0 15 5 19 12 4-7 10-12 19-12 13 0 23 9 23 24 0 25-32 47-42 56Z'

function BalloonChallenge({ onPop }) {
  const stageRef = useRef(null)
  const activePointer = useRef(null)
  const frame = useRef(0)
  const audioRef = useRef(null)
  const [drag, setDrag] = useState(null)
  const [flight, setFlight] = useState(null)
  const [popped, setPopped] = useState(false)
  const [message, setMessage] = useState('Pull the arrow back, then let it fly.')
  const [petalBurst, setPetalBurst] = useState(false)

  useEffect(() => () => { audioRef.current?.close() }, [])

  const point = useCallback((event) => {
    const rect = stageRef.current.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top, w: rect.width, h: rect.height }
  }, [])

  const startDrag = event => {
    if (popped || flight) return
    const p = point(event)
    if (p.y < p.h * 0.55) return
    event.preventDefault()
    stageRef.current.setPointerCapture(event.pointerId)
    activePointer.current = event.pointerId
    setDrag(p)
    setMessage('Aim with a small pull to either side.')
  }

  const moveDrag = event => {
    if (activePointer.current !== event.pointerId) return
    event.preventDefault()
    setDrag(point(event))
  }

  const launch = event => {
    if (activePointer.current !== event.pointerId || !drag) return
    activePointer.current = null
    const rect = stageRef.current.getBoundingClientRect()
    const anchor = { x: 60, y: rect.height * 0.76 }
    const pullX = drag.x - anchor.x
    const pullY = drag.y - anchor.y
    const pull = Math.hypot(pullX, pullY)
    setDrag(null)
    if (pull < 22) { setMessage('Pull a little further back first.'); return }

    const direction = { x: -pullX, y: -pullY }
    const magnitude = Math.hypot(direction.x, direction.y)
    direction.x /= magnitude
    direction.y /= magnitude
    const target = { x: rect.width * 0.65, y: rect.height * 0.32 }
    const toTarget = { x: target.x - anchor.x, y: target.y - anchor.y }
    const along = Math.max(0, toTarget.x * direction.x + toTarget.y * direction.y)
    const closest = { x: anchor.x + direction.x * along, y: anchor.y + direction.y * along }
    const hit = Math.hypot(target.x - closest.x, target.y - closest.y) < Math.min(rect.width * 0.15, 61)
    const distance = hit ? Math.max(0, along - 148) : Math.min(rect.height * 1.25, Math.max(260, along + 140))
    const started = performance.now()
    const duration = hit ? 620 : 900
    setMessage('')

    const animate = now => {
      const progress = Math.min(1, (now - started) / duration)
      const eased = 1 - Math.pow(1 - progress, 2.2)
      setFlight({ x: anchor.x + direction.x * distance * eased, y: anchor.y + direction.y * distance * eased, angle: Math.atan2(direction.y, direction.x) * 180 / Math.PI })
      if (progress < 1) frame.current = requestAnimationFrame(animate)
      else {
        setFlight(null)
        if (hit) {
          setPopped(true)
          setPetalBurst(true)
          try {
            const Ctx = window.AudioContext || window.webkitAudioContext
            if (Ctx) {
              audioRef.current ||= new Ctx()
              const ctx = audioRef.current
              const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.16, ctx.sampleRate)
              const data = buffer.getChannelData(0)
              for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)
              const source = ctx.createBufferSource()
              const gain = ctx.createGain()
              source.buffer = buffer
              gain.gain.value = 0.13
              source.connect(gain).connect(ctx.destination)
              source.start()
            }
          } catch { /* sound is a tiny enhancement; the pop animation is independent */ }
          window.setTimeout(onPop, 1650)
        } else setMessage('Almost! Pull back and aim a little closer to the heart.')
      }
    }
    frame.current = requestAnimationFrame(animate)
  }

  const rect = stageRef.current?.getBoundingClientRect()
  const width = rect?.width || 390
  const height = rect?.height || 620
  const anchor = { x: 60, y: height * 0.76 }
  const balloon = { x: width * 0.65, y: height * 0.32 }
  const pullX = drag ? drag.x - anchor.x : 0
  const pullY = drag ? drag.y - anchor.y : 0
  const aim = drag && Math.hypot(pullX, pullY) > 6 ? { x: -pullX, y: -pullY } : { x: balloon.x - anchor.x, y: balloon.y - anchor.y }
  const angle = flight?.angle ?? Math.atan2(aim.y, aim.x) * 180 / Math.PI
  const arrowX = flight?.x ?? anchor.x + (drag ? pullX : 0)
  const arrowY = flight?.y ?? anchor.y + (drag ? pullY : 0) - 18
  return <section className="journey-screen challenge-screen" aria-label="Heart balloon challenge">
    <div className="challenge-top"><p className="eyebrow">A tiny birthday quest</p><h1>Ready, <em>aim, love.</em></h1><p>Pop the heart to find your first surprise.</p></div>
    <div ref={stageRef} className="balloon-stage" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={launch} onPointerCancel={() => { activePointer.current = null; setDrag(null) }}>
      <div className="stage-orbit orbit-one" /><div className="stage-orbit orbit-two" />
      <div className="floating-heart heart-a">♡</div><div className="floating-heart heart-b">✦</div><div className="floating-heart heart-c">♡</div>
      <div className={`bow-launcher${drag ? ' is-drawn' : ''}`} aria-hidden="true"><img src={assetPath('images/archer.svg')} alt="" draggable="false"/></div>
      <div className={`heart-balloon${popped ? ' is-popped' : ''}`} style={{ left: `${balloon.x}px`, top: `${balloon.y}px` }}>
        <svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="balloon-shine" cx=".3" cy=".2"><stop stopColor="#fff5f3"/><stop offset=".7" stopColor="#ed95a5"/><stop offset="1" stopColor="#c55d74"/></radialGradient></defs><path d={HEART_PATH} fill="url(#balloon-shine)"/><ellipse cx="31" cy="28" rx="7" ry="12" fill="#fff" opacity=".5" transform="rotate(-35 31 28)"/></svg>
        <svg className="balloon-lotus" viewBox="0 0 100 70" aria-hidden="true"><g fill="#fff2dc" stroke="#cf9a88" strokeWidth="1.4"><path d="M50 56C31 42 31 19 50 7c19 12 19 35 0 49Z"/><path d="M49 56C25 50 14 31 25 16c18 7 29 25 24 40Z"/><path d="M51 56c24-6 35-25 24-40-18 7-29 25-24 40Z"/><path d="M48 57C26 60 9 47 12 31c17 0 31 11 36 26Z"/><path d="M52 57c22 3 39-10 36-26-17 0-31 11-36 26Z"/></g><circle cx="50" cy="52" r="5" fill="#d6a45d"/></svg>
        <span className="balloon-knot"/><span className="balloon-string"/>
      </div>
      {!popped && <div className={`arrow-drag-area${drag ? ' is-dragging' : ''}`} style={{ left: arrowX, top: arrowY, transform: `rotate(${angle}deg)` }}>
        <svg className="challenge-arrow" viewBox="0 0 160 36" aria-label="Heart-tipped arrow nocked in the bow"><defs><linearGradient id="arrow-wood" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#edc68c"/><stop offset=".5" stopColor="#fff0c9"/><stop offset="1" stopColor="#a86b46"/></linearGradient></defs><path d="M3 18H139" stroke="#704833" strokeWidth="5" strokeLinecap="round"/><path d="M5 16.5H138" stroke="url(#arrow-wood)" strokeWidth="2.5" strokeLinecap="round"/><path d="M8 18 28 4q-6 13-1 14-5 1 1 14z" fill="#e96691" stroke="#a84066" strokeWidth="1.5" strokeLinejoin="round"/><path d="m13 13 10 6m-12 2 9 5m0-19 7 5" stroke="#ffd7e2" strokeWidth="2" strokeLinecap="round"/><path d="M140 18c-3-4-8-6-11-2-3 4 2 9 11 15 9-6 14-11 11-15-3-4-8-2-11 2Z" fill="#e5ad39" stroke="#b68027" strokeWidth="1.5" strokeLinejoin="round"/><path d="m139 5 2-4 2 4 4 1-4 2-2 4-2-4-4-2z" fill="#f0c65f"/></svg>
      </div>}
      <div className={`aim-guide${drag ? ' is-visible' : ''}`} style={{ left: anchor.x, top: anchor.y - 5, transform: `rotate(${angle}deg)`, width: Math.min(180, Math.hypot(balloon.x-anchor.x, balloon.y-anchor.y)) }} />
      <div className="challenge-instruction"><span className="instruction-icon"><ArrowUpRight size={17}/></span>{message}</div>
      <div className="pull-hint"><ArrowUp size={15}/> drag back</div>
    </div>
    {petalBurst && <div className="petal-explosion" aria-hidden="true">{Array.from({ length: 76 }, (_, i) => { const theta = i * 2.399; const radius = 55 + (i % 5) * 33; return <i key={i} style={{ '--petal-x': `${Math.cos(theta) * radius}vw`, '--petal-y': `${Math.sin(theta) * radius * 0.72}vh`, '--petal-turn': `${i * 81}deg`, '--petal-delay': `${(i % 9) * 9}ms`, '--petal-scale': `${0.65 + (i % 4) * 0.13}` }} /> })}</div>}
    <div className="challenge-footer"><span>Take your time, there’s no rush.</span><Sparkles size={17}/></div>
    <Sprinkle count={10} className="challenge-sprinkle" />
  </section>
}

function Cake({ onBlow }) {
  const [lit, setLit] = useState(false)
  const [blown, setBlown] = useState(false)
  useEffect(() => {
    const timer = window.setTimeout(() => setLit(true), 4270)
    return () => window.clearTimeout(timer)
  }, [])
  return <section className="journey-screen cake-screen">
    <div className="cake-heading"><p className="eyebrow">A little birthday magic</p><h1>Make a wish, <em>Sinch!</em></h1><p>Your next chapter deserves a candlelight moment.</p></div>
    <div className={`cake-stage${lit ? ' cake-is-lit' : ''}${blown ? ' cake-is-blown' : ''}`}>
      <div className="cake-glow" />
      <div className="cake-art">
        <div className="cake-tier tier-bottom"><span className="icing-drip"/><i className="tier-decoration dec-1">✿</i><i className="tier-decoration dec-2">♡</i><i className="tier-decoration dec-3">✿</i><i className="tier-decoration dec-4">♡</i></div>
        <div className="cake-tier tier-middle"><span className="icing-drip"/><i className="tier-decoration dec-1">♡</i><i className="tier-decoration dec-2">✿</i><i className="tier-decoration dec-3">♡</i></div>
        <div className="cake-tier tier-top"><span className="icing-drip"/><i className="tier-decoration dec-1">✿</i><i className="tier-decoration dec-2">♡</i></div>
        <div className="cake-plate" />
        <div className="candle"><div className="candle-stripe"/><div className="wick"/><div className="match-glow"/><div className="flame"/><div className="smoke smoke-one"/><div className="smoke smoke-two"/></div>
        <div className="matchstick" aria-hidden="true"><i/></div>
        <div className="cake-spark cake-spark-1">✧</div><div className="cake-spark cake-spark-2">✦</div><div className="cake-spark cake-spark-3">✧</div>
      </div>
      <p className="cake-caption">Twenty-one looks lovely on you.</p>
    </div>
    {!lit ? <p className="cake-wait">A candle is being lit just for you…</p> : <button className="primary-button blow-button" type="button" onClick={() => { setBlown(true); window.setTimeout(onBlow, 900) }}>BLOW THE CANDLE <span>✧</span></button>}
  </section>
}

export default function BirthdayJourney({ scene, setScene, onReady }) {
  if (scene === 'challenge') return <BalloonChallenge onPop={() => setScene('invitation')} />
  if (scene === 'invitation') return <section className="journey-screen invitation-screen"><div className="invitation-card"><span className="invitation-stamp">a note<br/>for you</span><p className="eyebrow">A little envelope from the heart</p><div className="invitation-flower">✿</div><h1>Hey <em>{config.nickname}!</em> <span>♥</span></h1><p className="invitation-copy">Are you ready for a little surprise?<br/><span>{config.invitation}</span></p><button className="primary-button" type="button" onClick={onReady}>READY <span>→</span></button><small>Best enjoyed with the sound on, if you like.</small></div><Sprinkle count={14}/></section>
  if (scene === 'cake') return <Cake onBlow={() => setScene('birthday')} />
  return <section className="journey-screen birthday-screen"><Sprinkle count={30}/><div className="birthday-halo"/><div className="birthday-content"><p className="eyebrow">The day is all yours</p><div className="birthday-number">21</div><h1>Happy 21st<br/><em>Birthday, Sinch!</em> <span>♥</span></h1><p>{config.birthdayMessage}</p><a href="#memories" className="primary-button scrapbook-cta" onClick={event => { event.preventDefault(); setScene('scrapbook'); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>OPEN OUR SCRAPBOOK <span>↗</span></a><div className="birthday-signoff">a whole new chapter, just for you</div></div><div className="birthday-confetti" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ '--i': i, left: `${(i * 53 + 7) % 100}%`, animationDuration: `${5 + (i % 6) * 0.7}s`, animationDelay: `${i * -0.4}s` }} />)}</div></section>
}
