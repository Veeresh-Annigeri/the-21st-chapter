import { useRef, useState } from 'react'
import { Heart, Sparkles } from 'lucide-react'
import { config } from '../data/config'
import { forever } from '../data/forever'
import { useScrollReveal } from '../components/Decor'

export default function ForeverScene({ onYes }) {
  const [answered, setAnswered] = useState(false)
  const [noPosition, setNoPosition] = useState(null)
  const boardRef = useRef(null)
  const noRef = useRef(null)
  const yesRef = useRef(null)
  useScrollReveal([answered])

  const dodgeNo = event => {
    event?.preventDefault?.()
    const board = boardRef.current?.getBoundingClientRect()
    const button = noRef.current?.getBoundingClientRect()
    const yesButton = yesRef.current?.getBoundingClientRect()
    if (!board || !button || !yesButton) return
    const maxX = Math.max(0, board.width - button.width - 8)
    const maxY = Math.max(0, board.height - button.height - 8)
    const pointerX = event?.clientX ? event.clientX - board.left : board.width * 0.7
    const pointerY = event?.clientY ? event.clientY - board.top : board.height * 0.5
    const minX = Math.min(maxX, Math.max(board.width * 0.58, yesButton.right - board.left + 20))
    let choice = { left: maxX, top: maxY * 0.12 }
    let farthest = -1
    for (let attempt = 0; attempt < 16; attempt += 1) {
      const candidate = { left: minX + Math.random() * (maxX - minX), top: Math.random() * maxY }
      const distance = Math.hypot(candidate.left - pointerX, candidate.top - pointerY)
      const avoidsPointer = pointerX < candidate.left - 18 || pointerX > candidate.left + button.width + 18 || pointerY < candidate.top - 18 || pointerY > candidate.top + button.height + 18
      if (distance > farthest) { farthest = distance; choice = candidate }
      if (distance > 110 && avoidsPointer) { choice = candidate; break }
    }
    setNoPosition(choice)
  }

  const chooseYes = () => {
    setAnswered(true)
    onYes()
  }

  return <section className={`forever-screen${answered ? ' forever-answered' : ''}`} id="forever" aria-labelledby="forever-title">
    <div className="forever-orbit" aria-hidden="true"/><div className="forever-glow" aria-hidden="true"/>
    {!answered ? <div className="forever-prompt" data-reveal>
      <p className="eyebrow"><Sparkles size={14}/> one last question, Sinch</p>
      <div className="forever-heart" aria-hidden="true">♡</div>
      <h2 id="forever-title">{forever.question}</h2>
      <p className="forever-subtitle">There is only one answer my heart is hoping for.</p>
      <div className="promise-stage" ref={boardRef}>
        <button type="button" ref={yesRef} className="promise-yes" onClick={chooseYes}>{forever.yesLabel} <Heart size={17} fill="currentColor"/></button>
        <button type="button" ref={noRef} className="promise-no" style={noPosition ? { left: `${noPosition.left}px`, top: `${noPosition.top}px` } : undefined} onPointerEnter={dodgeNo} onPointerDown={event => { if (event.pointerType === 'touch') dodgeNo(event) }} onFocus={dodgeNo} onClick={dodgeNo}>{forever.noLabel}</button>
      </div>
      <small className="promise-whisper">psst… try to catch “no” if you can ♡</small>
    </div> : <div className="forever-answer" data-reveal>
      <p className="eyebrow"><Sparkles size={14}/> my favourite answer</p>
      <h2 id="forever-title">I love you, <em>{config.nickname}!</em></h2>
      <figure className="forever-photo"><span className="forever-photo-tape"/><img src={config.foreverPhoto} alt="A replaceable photo placeholder for a picture of Sinch and Veeresh"/><figcaption>one of my favourite us</figcaption></figure>
      <article className="forever-love-note">
        <p className="forever-note-kicker">a little note from my heart</p>
        {forever.loveNote.map((line, index) => <p className="forever-note-line" data-reveal key={line} style={{ '--delay': `${(index % 4) * 65}ms` }}><span>{String(index + 1).padStart(2, '0')}</span>{line}</p>)}
        <p className="forever-note-final">{forever.finalLine}</p>
        <p className="forever-note-signature">Always yours,<br/><em>{config.sender}</em></p>
      </article>
    </div>}
  </section>
}
