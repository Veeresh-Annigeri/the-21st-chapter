import { useCallback, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import BirthdayJourney from './scenes/BirthdayJourney'
import Scrapbook from './scenes/Scrapbook'
import { MusicControl } from './components/Decor'
import { useAmbientMusic } from './hooks/useAmbientMusic'

export default function App() {
  const [scene, setScene] = useState('challenge')
  const music = useAmbientMusic()
  const ready = useCallback(async () => {
    try { await music.start() } catch { /* the cake journey continues if audio is unavailable */ }
    setScene('cake')
  }, [music.start])
  const restart = useCallback(() => {
    setScene('challenge')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    void music.restartMusic()
  }, [music.restartMusic])
  const yes = useCallback(() => { void music.playAfterYes() }, [music.playAfterYes])

  return <div className={`app-shell scene-${scene}`}>
    {scene !== 'challenge' && <MusicControl active={music.active} muted={music.muted} onToggle={music.toggleMute}/>}
    {scene !== 'challenge' && <button className="restart-button" type="button" onClick={restart}><RotateCcw size={14}/><span>Begin again</span></button>}
    {scene === 'scrapbook' ? <Scrapbook onYes={yes}/> : <BirthdayJourney scene={scene} setScene={setScene} onReady={ready}/>}
  </div>
}
