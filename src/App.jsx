import { useCallback, useState } from 'react'
import BirthdayJourney from './scenes/BirthdayJourney'
import Scrapbook from './scenes/Scrapbook'
import { MusicControl } from './components/Decor'
import { useAmbientMusic } from './hooks/useAmbientMusic'

export default function App() {
  const [scene, setScene] = useState('challenge')
  const music = useAmbientMusic()
  const ready = useCallback(async () => {
    await music.start()
    setScene('cake')
  }, [music.start])

  return <div className={`app-shell scene-${scene}`}>
    {scene !== 'challenge' && <MusicControl active={music.active} muted={music.muted} onToggle={music.toggleMute}/>}
    {scene === 'scrapbook' ? <Scrapbook/> : <BirthdayJourney scene={scene} setScene={setScene} onReady={ready}/>}
  </div>
}
