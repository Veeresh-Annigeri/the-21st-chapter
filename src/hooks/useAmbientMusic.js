import { useCallback, useEffect, useRef, useState } from 'react'
import { config } from '../data/config'

// The gentle original Web Audio loop remains available until personal tracks are added.
const NOTES = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23]

export function useAmbientMusic() {
  const contextRef = useRef(null)
  const timerRef = useRef(null)
  const indexRef = useRef(0)
  const mutedRef = useRef(false)
  const audioRef = useRef({ birthday: null, afterYes: null })
  const currentTrackRef = useRef('birthday')
  const [active, setActive] = useState(false)
  const [muted, setMuted] = useState(false)
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    const prefix = import.meta.env.BASE_URL || '/'
    const makeAudio = (path, loop) => {
      const audio = new Audio(`${prefix}${path.replace(/^\//, '')}`)
      audio.preload = 'auto'
      audio.loop = loop
      audio.volume = 0.68
      return audio
    }
    audioRef.current = {
      birthday: makeAudio(config.music.birthdayTrack, false),
      afterYes: makeAudio(config.music.afterYesTrack, true),
    }
    return () => {
      window.clearInterval(timerRef.current)
      Object.values(audioRef.current).forEach(audio => { audio.pause(); audio.src = '' })
      contextRef.current?.close()
    }
  }, [])

  const playNote = useCallback(() => {
    const context = contextRef.current
    if (!context || mutedRef.current) return
    const now = context.currentTime
    const master = context.createGain()
    master.gain.setValueAtTime(0.0001, now)
    master.gain.exponentialRampToValueAtTime(0.035, now + 0.16)
    master.gain.exponentialRampToValueAtTime(0.0001, now + 1.8)
    master.connect(context.destination)
    const root = NOTES[indexRef.current % NOTES.length]
    ;[root, root * 1.5, root * 2].forEach((frequency, voice) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = voice === 0 ? 'sine' : 'triangle'
      oscillator.frequency.value = frequency
      gain.gain.value = voice === 0 ? 0.28 : 0.08
      oscillator.connect(gain).connect(master)
      oscillator.start(now)
      oscillator.stop(now + 1.9)
    })
    indexRef.current += 1
  }, [])

  const startFallback = useCallback(async () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return
    contextRef.current ||= new AudioContextClass()
    await contextRef.current.resume()
    setFallback(true)
  }, [])

  const playTrack = useCallback(async trackName => {
    const tracks = audioRef.current
    const audio = tracks[trackName]
    if (currentTrackRef.current === trackName && audio && !audio.paused && !audio.ended) return
    Object.entries(tracks).forEach(([name, item]) => {
      if (name !== trackName) { item.pause(); item.currentTime = 0 }
    })
    currentTrackRef.current = trackName
    setActive(true)
    setFallback(false)
    if (!audio) { await startFallback(); return }
    audio.muted = mutedRef.current
    audio.currentTime = 0
    if (mutedRef.current) return
    try {
      await audio.play()
    } catch {
      await startFallback()
    }
  }, [startFallback])

  const start = useCallback(() => playTrack('birthday'), [playTrack])
  const playAfterYes = useCallback(() => playTrack('afterYes'), [playTrack])
  const restartMusic = useCallback(() => {
    if (active) return playTrack('birthday')
    return Promise.resolve()
  }, [active, playTrack])

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current
    mutedRef.current = next
    setMuted(next)
    Object.values(audioRef.current).forEach(audio => { audio.muted = next })
    if (next) {
      setFallback(false)
      return
    }
    if (!active) return
    const audio = audioRef.current[currentTrackRef.current]
    audio?.play().then(() => setFallback(false)).catch(() => startFallback())
  }, [active, startFallback])

  useEffect(() => {
    window.clearInterval(timerRef.current)
    if (!active || muted || !fallback) return undefined
    playNote()
    timerRef.current = window.setInterval(playNote, 1800)
    return () => window.clearInterval(timerRef.current)
  }, [active, muted, fallback, playNote])

  return { active, muted, start, playAfterYes, restartMusic, toggleMute }
}
