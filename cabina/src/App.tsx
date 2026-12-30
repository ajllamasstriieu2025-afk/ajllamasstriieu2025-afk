import { useEffect, useState, useRef } from 'react'
import { RadarView } from './components/RadarView'
import { sampleGigs } from './listings'
import { playClubBeat, stopClubBeat } from './utils/audioSynth'
import type { Gig } from './types'

export default function App() {
  const [gigs] = useState(() => sampleGigs(new Date()))
  const [saved, setSaved] = useState<string[]>([])
  const [playing, setPlaying] = useState('')
  const timer = useRef<number | undefined>(undefined)

  function stop() {
    window.clearTimeout(timer.current)
    stopClubBeat()
    setPlaying('')
  }

  useEffect(() => () => {
    window.clearTimeout(timer.current)
    stopClubBeat()
  }, [])

  function preview(gig: Gig) {
    stop()
    if (playing === gig.clubName) return
    playClubBeat(gig.sampleAudioGenre || 'deep')
    setPlaying(gig.clubName)
    timer.current = window.setTimeout(stop, 8000)
  }

  function toggle(gig: Gig) {
    setSaved(ids => ids.includes(gig.id) ? ids.filter(id => id !== gig.id) : [...ids, gig.id])
  }

  return <div className="cabina-app">
    <header className="cabina-nav">
      <strong className="cabina-wordmark">CABINA<span aria-hidden="true">◆</span></strong>
      <span>Demo · Salas ficticias</span>
    </header>
    {playing && <button className="fixed bottom-4 right-4 z-50 bg-black border-2 border-white px-5 py-3 text-white cursor-pointer" onClick={stop}>
      Detener audio · {playing}
    </button>}
    <main className="cabina-main">
      <RadarView gigs={gigs} onApplyGig={toggle} onPreviewSound={preview}
        applications={saved.map(gigId => ({ gigId }))} />
    </main>
  </div>
}
