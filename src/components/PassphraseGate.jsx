import { useState } from 'react'
import { ArrowRight, Heart, LockKeyhole } from 'lucide-react'

const ACCESS_CODE = 'veeresh<3sinch'

export default function PassphraseGate({ onUnlock }) {
  const [code, setCode] = useState('')
  const [wrongCount, setWrongCount] = useState(0)

  const submit = event => {
    event.preventDefault()
    if (code === ACCESS_CODE) {
      onUnlock()
      return
    }
    setCode('')
    setWrongCount(count => count + 1)
  }

  return <main className="passphrase-screen">
    <section className="passphrase-card" aria-labelledby="passphrase-title">
      <div className="passphrase-lock" aria-hidden="true"><LockKeyhole size={19}/><Heart size={13} fill="currentColor"/></div>
      <p className="eyebrow">A little birthday secret</p>
      <h1 id="passphrase-title">Only for <em>you.</em></h1>
      <p className="passphrase-copy">Enter the secret phrase to open your surprise.</p>
      <form onSubmit={submit} className={wrongCount ? 'passphrase-form has-error' : 'passphrase-form'}>
        <label className="passphrase-label" htmlFor="birthday-passphrase">Passphrase</label>
        <input id="birthday-passphrase" type="password" value={code} onChange={event => { setCode(event.target.value); if (wrongCount) setWrongCount(0) }} autoComplete="off" autoCapitalize="none" spellCheck="false" placeholder="Enter the secret phrase" autoFocus />
        <button className="primary-button" type="submit" disabled={code.length === 0}>{code.length === 0 ? 'Please enter the passphrase' : 'UNLOCK THE SURPRISE'} <ArrowRight size={16}/></button>
      </form>
      {wrongCount > 0 && <p key={wrongCount} className="passphrase-error" role="alert">That phrase didn’t match. Please try again.</p>}
      <div className="passphrase-heart" aria-hidden="true">♥</div>
    </section>
  </main>
}
