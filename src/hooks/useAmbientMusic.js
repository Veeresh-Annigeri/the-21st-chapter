import { useCallback, useEffect, useRef, useState } from 'react'

// A quiet, original Web Audio lullaby loop. It starts only from the READY gesture.
const NOTES = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23]

export function useAmbientMusic() {
  const contextRef = useRef(null)
  const timerRef = useRef(null)
  const indexRef = useRef(0)
  const [active, setActive] = useState(false)
  const [muted, setMuted] = useState(false)

  const playNote = useCallback(() => {
    const context = contextRef.current
    if (!context || muted) return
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
  }, [muted])

  const start = useCallback(async () => {
    if (!contextRef.current) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext
      if (!AudioContextClass) return
      contextRef.current = new AudioContextClass()
    }
    await contextRef.current.resume()
    setActive(true)
  }, [])

  const toggleMute = useCallback(() => setMuted(value => !value), [])

  useEffect(() => {
    if (!active || muted) {
      window.clearInterval(timerRef.current)
      return
    }
    playNote()
    timerRef.current = window.setInterval(playNote, 1800)
    return () => window.clearInterval(timerRef.current)
  }, [active, muted, playNote])

  useEffect(() => () => {
    window.clearInterval(timerRef.current)
    contextRef.current?.close()
  }, [])

  return { active, muted, start, toggleMute }
}
