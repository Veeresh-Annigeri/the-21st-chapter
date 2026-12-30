import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ArrowUp, Sparkles } from 'lucide-react'
import { config } from '../data/config'
import { assetPath } from '../data/assetPath'
import { Sprinkle } from '../components/Decor'

const HEART_PATH = 'M50 88C40 79 8 57 8 32 8 17 18 8 31 8c9 0 15 5 19 12 4-7 10-12 19-12 13 0 23 9 23 24 0 25-32 47-42 56Z'

function BalloonChallenge({ onPop }) {
  const stageRef = useRef(null)
  const activePointer = useRef(null)
  const pointerStart = useRef(null)
  const frame = useRef(0)
  const revealTimer = useRef(0)
  const audioRef = useRef(null)
  const [drag, setDrag] = useState(null)
  const [flight, setFlight] = useState(null)
  const [popped, setPopped] = useState(false)
  const [message, setMessage] = useState('Pull the arrow back, then let it fly.')
  const [petalBurst, setPetalBurst] = useState(false)
  const [stageSize, setStageSize] = useState({ width: 390, height: 620 })

  useEffect(() => () => {
    cancelAnimationFrame(frame.current)
    window.clearTimeout(revealTimer.current)
    audioRef.current?.close()
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const measure = () => {
      const { width, height } = stage.getBoundingClientRect()
      setStageSize({ width, height })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  const point = useCallback((event) => {
    const rect = stageRef.current.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top, w: rect.width, h: rect.height }
  }, [])

  const startDrag = event => {
    if (popped || flight || !event.target.closest('.arrow-drag-area')) return
    const p = point(event)
    event.preventDefault()
    stageRef.current.setPointerCapture(event.pointerId)
    activePointer.current = event.pointerId
    pointerStart.current = p
    setDrag({ x: 0, y: 0 })
    setMessage('Pull the arrow back, then let it fly.')
  }

  const moveDrag = event => {
    if (activePointer.current !== event.pointerId) return
    event.preventDefault()
    const p = point(event)
    const dx = p.x - pointerStart.current.x
    const dy = p.y - pointerStart.current.y
    const distance = Math.hypot(dx, dy)
    const scale = distance > 132 ? 132 / distance : 1
    setDrag({ x: dx * scale, y: dy * scale })
  }

  const launch = event => {
    if (activePointer.current !== event.pointerId || !drag) return
    activePointer.current = null
    pointerStart.current = null
    const pullX = drag.x
    const pullY = drag.y
    const pull = Math.hypot(pullX, pullY)
    setDrag(null)
    if (pull < 18) { setMessage('Pull the arrow back a little further first.'); return }

    const start = { x: anchor.x + pullX, y: anchor.y + pullY }
    const target = balloon
    const toTarget = { x: target.x - start.x, y: target.y - start.y }
    const magnitude = Math.hypot(toTarget.x, toTarget.y)
    const direction = { x: toTarget.x / magnitude, y: toTarget.y / magnitude }
    const along = Math.max(0, toTarget.x * direction.x + toTarget.y * direction.y)
    const closest = { x: start.x + direction.x * along, y: start.y + direction.y * along }
    const clearShot = Math.hypot(target.x - closest.x, target.y - closest.y) < Math.min(width * 0.12, 48)
    const arrowWidth = Math.min(168, width * 0.44)
    const arrowTipOffset = arrowWidth * (381 / 420)
    const distanceToTarget = Math.max(0, along - arrowTipOffset)
    const maxDistance = Math.max(width, height) * 1.5 + pull * 2.1
    const hit = clearShot && distanceToTarget <= maxDistance
    const xLimit = direction.x > 0 ? (width - 14 - arrowTipOffset * direction.x - start.x) / direction.x : direction.x < 0 ? (start.x - 14) / -direction.x : Infinity
    const yLimit = direction.y > 0 ? (height - 14 - arrowTipOffset * direction.y - start.y) / direction.y : direction.y < 0 ? (start.y - 14) / -direction.y : Infinity
    const distance = hit ? Math.min(maxDistance, distanceToTarget + 48) : Math.max(0, Math.min(maxDistance, xLimit, yLimit))
    const started = performance.now()
    setMessage('')

    const animate = now => {
      const progress = Math.min(1, (now - started) / duration)
      const eased = 1 - Math.pow(1 - progress, 2.2)
      const arc = -Math.sin(progress * Math.PI) * Math.min(24, distance * 0.04)
      const x = start.x + direction.x * distance * eased
      const y = start.y + direction.y * distance * eased + arc
      setFlight({ x, y, angle: Math.atan2(direction.y, direction.x) * 180 / Math.PI })
      const tipX = x + direction.x * arrowTipOffset
      const tipY = y + direction.y * arrowTipOffset
      const actualHit = hit && (Math.hypot(target.x - tipX, target.y - tipY) < Math.min(width * 0.18, 68) || progress >= 0.99)
      if (actualHit || progress >= 1) {
        if (actualHit) {
          setFlight(null)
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
          } catch { /* sound is a small enhancement; the pop animation is independent */ }
          revealTimer.current = window.setTimeout(onPop, 1650)
        } else {
          setMessage('Almost! The arrow is coming back. Try again!')
          const returnStarted = performance.now()
          const returnDuration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 420
          const returnArrow = returnNow => {
            const returnProgress = Math.min(1, (returnNow - returnStarted) / returnDuration)
            const easedReturn = 1 - Math.pow(1 - returnProgress, 2.4)
            setFlight({
              x: x + (start.x - x) * easedReturn,
              y: y + (start.y - y) * easedReturn,
              angle: Math.atan2(direction.y, direction.x) * 180 / Math.PI,
            })
            if (returnProgress < 1) frame.current = requestAnimationFrame(returnArrow)
            else {
              setFlight(null)
              setMessage('Pull the arrow back, then let it fly.')
            }
          }
          frame.current = requestAnimationFrame(returnArrow)
        }
      } else frame.current = requestAnimationFrame(animate)
    }
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : Math.max(420, 820 - pull * 1.5)
    frame.current = requestAnimationFrame(animate)
  }

  const width = stageSize.width
  const height = stageSize.height
  const bowSize = Math.min(186, Math.max(132, width * 0.38))
  const bowLeft = width * 0.08
  const bowTop = height * 0.46
  const anchor = { x: bowLeft + bowSize * 0.584, y: bowTop + bowSize * 0.469 }
  const balloon = { x: width * 0.65, y: height * 0.32 }
  const pullX = drag?.x || 0
  const pullY = drag?.y || 0
  const aim = { x: balloon.x - anchor.x - pullX, y: balloon.y - anchor.y - pullY }
  const angle = flight?.angle ?? Math.atan2(aim.y, aim.x) * 180 / Math.PI
  const arrowWidth = Math.min(168, width * 0.44)
  const arrowX = flight?.x ?? anchor.x + pullX
  const arrowY = flight?.y ?? anchor.y + pullY
  return <section className="journey-screen challenge-screen" aria-label="Heart balloon challenge">
    <div className="challenge-top"><p className="eyebrow">A tiny birthday quest</p><h1>Ready, <em>aim, love.</em></h1><p>Pop the heart to find your first surprise.</p></div>
      <div ref={stageRef} className="balloon-stage" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={launch} onPointerCancel={() => { activePointer.current = null; pointerStart.current = null; setDrag(null) }}>
      <div className="stage-orbit orbit-one" /><div className="stage-orbit orbit-two" />
      <div className="floating-heart heart-a">♡</div><div className="floating-heart heart-b">✦</div><div className="floating-heart heart-c">♡</div>
      <div className="bow-launcher" style={{ left: `${bowLeft}px`, top: `${bowTop}px`, width: `${bowSize}px`, height: `${bowSize}px` }} aria-hidden="true"><img src={assetPath('images/standalone_bow.svg')} alt="" draggable="false"/></div>
      <div className={`heart-balloon${popped ? ' is-popped' : ''}`} style={{ left: `${balloon.x}px`, top: `${balloon.y}px` }}>
        <svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="balloon-shine" cx=".3" cy=".2"><stop stopColor="#fff5f3"/><stop offset=".7" stopColor="#ed95a5"/><stop offset="1" stopColor="#c55d74"/></radialGradient></defs><path d={HEART_PATH} fill="url(#balloon-shine)"/><ellipse cx="31" cy="28" rx="7" ry="12" fill="#fff" opacity=".5" transform="rotate(-35 31 28)"/></svg>
        <svg className="balloon-lotus" viewBox="0 0 100 70" aria-hidden="true"><g fill="#fff2dc" stroke="#cf9a88" strokeWidth="1.4"><path d="M50 56C31 42 31 19 50 7c19 12 19 35 0 49Z"/><path d="M49 56C25 50 14 31 25 16c18 7 29 25 24 40Z"/><path d="M51 56c24-6 35-25 24-40-18 7-29 25-24 40Z"/><path d="M48 57C26 60 9 47 12 31c17 0 31 11 36 26Z"/><path d="M52 57c22 3 39-10 36-26-17 0-31 11-36 26Z"/></g><circle cx="50" cy="52" r="5" fill="#d6a45d"/></svg>
        <span className="balloon-knot"/><span className="balloon-string"/>
      </div>
      {!popped && <div className={`arrow-drag-area${drag ? ' is-dragging' : ''}${flight ? ' is-flying' : ''}`} style={{ left: arrowX - arrowWidth * (16 / 420), top: arrowY - arrowWidth * (73 / 420), width: `${arrowWidth}px`, transform: `rotate(${angle}deg)` }}>
        <img className="challenge-arrow" src={assetPath('images/arrow.svg')} alt="Drag the arrow to aim" draggable="false" />
      </div>}
      <div className={`aim-guide${drag ? ' is-visible' : ''}`} style={{ left: anchor.x, top: anchor.y, transform: `rotate(${angle}deg)`, width: Math.min(180, Math.hypot(balloon.x-anchor.x, balloon.y-anchor.y)) }} />
      {petalBurst && <div className="petal-explosion" aria-hidden="true" style={{ left: `${balloon.x / width * 100}%`, top: `${balloon.y / height * 100}%` }}>
        <div className="flower-bloom"><svg viewBox="0 0 100 100">{Array.from({ length: 10 }, (_, i) => <path key={i} d="M50 50C39 40 42 25 50 17C58 25 61 40 50 50Z" style={{ '--bloom-color': ['#e7a2b0', '#f3d4d0', '#c98398'][i % 3] }} transform={`rotate(${i * 36} 50 50)`} />)}<circle cx="50" cy="50" r="8" fill="#e8c57d" stroke="#fff2e7" strokeWidth="2"/></svg></div>
        {Array.from({ length: 112 }, (_, i) => { const theta = i * 2.399; const radius = 28 + (i % 8) * 17; const colors = ['#e7a2b0', '#c98398', '#f3d4d0', '#b887a0', '#e8c57d']; return <i key={i} style={{ '--petal-x': `${Math.cos(theta) * radius}vw`, '--petal-y': `${Math.sin(theta) * radius * 0.68}vh`, '--petal-turn': `${i * 81}deg`, '--petal-delay': `${(i % 14) * 14 + Math.floor(i / 14) * 24}ms`, '--petal-scale': `${0.65 + (i % 4) * 0.13}`, '--petal-color': colors[i % colors.length] }}><svg viewBox="0 0 100 100"><path d={HEART_PATH}/></svg></i> })}
      </div>}
      <div className="challenge-instruction"><span className="instruction-icon"><ArrowUpRight size={17}/></span>{message}</div>
      <div className="pull-hint"><ArrowUp size={15}/> drag back</div>
    </div>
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
