import { useEffect, useRef, useState } from 'react'
import { Bath, Bone, ChevronDown, Dog, Drumstick, Footprints, Heart, Moon, Play, Tv, Volume2 } from 'lucide-react'
import { noteCollections } from '../loveNotes'
import { playGoldieBark } from '../lib/goldieSound'

function GoldenPuppy() {
  return (
    <svg viewBox="0 0 130 100" className="golden-puppy" aria-hidden="true">
      <g className="puppy-bob">
        <path className="puppy-tail" d="M94 68Q124 48 116 32" fill="none" stroke="#dba347" strokeWidth="11" strokeLinecap="round" />
        <g className="leg leg-b" transform="translate(57 74)">
          <path d="M0 0v14" stroke="#cf9c3f" strokeWidth="11" strokeLinecap="round" />
        </g>
        <g className="leg leg-a" transform="translate(85 74)">
          <path d="M0 0v14" stroke="#cf9c3f" strokeWidth="11" strokeLinecap="round" />
        </g>
        <ellipse cx="78" cy="70" rx="32" ry="20" fill="#e8b85d" />
        <g className="leg leg-a" transform="translate(63 76)">
          <path d="M0 0v14" stroke="#dba347" strokeWidth="12" strokeLinecap="round" />
        </g>
        <g className="leg leg-b" transform="translate(91 76)">
          <path d="M0 0v14" stroke="#dba347" strokeWidth="12" strokeLinecap="round" />
        </g>
        <g className="puppy-head">
          <ellipse cx="47" cy="45" rx="28" ry="29" fill="#f2cc7b" />
          <ellipse cx="24" cy="46" rx="11" ry="24" fill="#cb913e" transform="rotate(15 24 46)" />
          <ellipse cx="70" cy="46" rx="11" ry="24" fill="#cb913e" transform="rotate(-15 70 46)" />
          <circle cx="37" cy="43" r="3" fill="#392b23" />
          <circle cx="57" cy="43" r="3" fill="#392b23" />
          <ellipse cx="47" cy="58" rx="14" ry="11" fill="#ffe6aa" />
          <path d="M42 53q5-5 10 0l-5 5z" fill="#392b23" />
          <path d="M47 58v5m-7-1q7 7 14 0" fill="none" stroke="#392b23" strokeWidth="2" strokeLinecap="round" />
          <path d="M44 67q3 10 6 0" fill="#dc8f91" />
          <path d="M30 73q17 8 32 0" fill="none" stroke="#8f4058" strokeWidth="5" />
          <circle cx="47" cy="78" r="4" fill="#f9e3ac" />
        </g>
      </g>
    </svg>
  )
}

function DogHouse() {
  return (
    <svg viewBox="0 0 200 148" className="dog-house" aria-hidden="true">
      <ellipse cx="100" cy="140" rx="92" ry="7" fill="#a8b39a" opacity="0.55" />
      <path d="M14 66L100 12L186 66" fill="none" stroke="#8f4058" strokeWidth="13" strokeLinecap="round" />
      <path d="M100 12L14 66H186Z" fill="#a34a63" opacity="0.28" />
      <rect x="34" y="62" width="132" height="78" rx="4" fill="#bb8f61" />
      <path d="M34 88h132M34 114h132" stroke="#a67c50" strokeWidth="3" />
      <path d="M76 140v-42a24 24 0 0 1 48 0v42z" fill="#43302a" />
      <rect x="82" y="66" width="36" height="13" rx="3" fill="#f4ead8" stroke="#a67c50" strokeWidth="1.5" />
      <text x="100" y="76" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#8f4058" letterSpacing="1">GOLDIE</text>
      <g transform="translate(158 96) rotate(24)" fill="#f4ead8" stroke="#d8c9a8" strokeWidth="1">
        <circle cx="-8" cy="-4" r="4" /><circle cx="8" cy="-4" r="4" />
        <circle cx="-8" cy="5" r="4" /><circle cx="8" cy="5" r="4" />
        <rect x="-9" y="-3" width="18" height="7" rx="3.5" stroke="none" />
      </g>
    </svg>
  )
}

const ACTIVITY_LINES = {
  stick: 'A stick! Goldie trots off to fetch it, slow and proud. 🪵🐾',
  feed: 'Nom nom nom… Goldie is eating happily. Thank you for dinner! 🍗',
  bath: 'Splash splash! Goldie loves her bath — happy paws and bubbles everywhere. 🛁',
  rub: 'Belly up! Goldie rolled right over for her belly rub. 💗',
  nap: 'Shhh… Goldie is dreaming of mango mochi. 💤',
  walk: 'Walkies! Goldie will walk slowly after your pointer. 🦮',
  walkStop: 'Walk over. Goldie is back home, happily tired. 🐾',
}

const PUP_W = 110
const PUP_H = 85

export default function LittleCompanion({ kind, animate }) {
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [expanded, setExpanded] = useState(false)
  const [activity, setActivity] = useState(null)
  const [messageIndex, setMessageIndex] = useState(-1)
  const [activityLine, setActivityLine] = useState('')
  const [barking, setBarking] = useState(false)
  const [soundError, setSoundError] = useState('')
  const [roam, setRoam] = useState(null)
  const activityTimer = useRef()
  const roamRef = useRef(null)
  const pointerRef = useRef({ x: -200, y: -200 })
  const moving = animate && !reduceMotion
  const isGoldie = kind === 'goldie'
  const notes = noteCollections[isGoldie ? 'goldie' : 'cartoon']

  const homePos = () => ({
    x: Math.max(8, window.innerWidth - 150),
    y: Math.max(8, window.innerHeight - 148),
  })

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduceMotion(media.matches)
    media.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    update()
    return () => {
      media.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  useEffect(() => {
    setActivity(null)
    setMessageIndex(-1)
    setActivityLine('')
    roamRef.current = null
    setRoam(null)
    return () => clearTimeout(activityTimer.current)
  }, [kind])

  // The walker: one rAF loop moves Goldie slowly toward her current
  // target — a thrown item, her house, or the pointer on a walk.
  useEffect(() => {
    if (!roam || !moving) return undefined
    const onMove = (event) => { pointerRef.current = { x: event.clientX, y: event.clientY } }
    window.addEventListener('pointermove', onMove)
    let raf
    let last = performance.now()
    const step = (now) => {
      const r = roamRef.current
      if (!r) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (r.pauseUntil && now < r.pauseUntil) {
        raf = requestAnimationFrame(step)
        return
      }
      if (r.pauseUntil) {
        r.pauseUntil = 0
        if (r.phase === 'pickup') {
          r.carrying = true
          r.phase = 'back'
        }
      }
      const target = r.phase === 'back' || r.phase === 'return'
        ? homePos()
        : r.mode === 'follow' && r.phase === 'follow'
          ? { x: pointerRef.current.x - PUP_W / 2, y: pointerRef.current.y - 26 }
          : r.target
      const dx = target.x - r.x
      const dy = target.y - r.y
      const dist = Math.hypot(dx, dy)
      const speed = r.phase === 'back' ? 150 : r.phase === 'out' ? 185 : 105
      const isMoving = dist > 7
      if (isMoving) {
        const stepLen = Math.min(dist, speed * dt)
        r.x += (dx / dist) * stepLen
        r.y += (dy / dist) * stepLen
        if (Math.abs(dx) > 4) r.flip = dx < 0
      } else if (r.phase === 'out') {
        r.phase = 'pickup'
        r.dip = true
        r.pauseUntil = now + 750
      } else if (r.phase === 'back' || r.phase === 'return') {
        roamRef.current = null
        setRoam(null)
        return
      }
      setRoam({ x: r.x, y: r.y, flip: r.flip, moving: isMoving, carrying: r.carrying, dip: r.dip && r.phase === 'pickup', item: r.item, phase: r.phase })
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [roam !== null, moving])

  useEffect(() => {
    const stop = () => {
      roamRef.current = null
      setRoam(null)
    }
    const pauseWhenHidden = () => { if (document.hidden) stop() }
    if (!moving) stop()
    window.addEventListener('resize', stop)
    document.addEventListener('visibilitychange', pauseWhenHidden)
    return () => {
      window.removeEventListener('resize', stop)
      document.removeEventListener('visibilitychange', pauseWhenHidden)
    }
  }, [moving])

  const startFetch = (prop) => {
    if (roamRef.current) return
    setActivity(null)
    if (prop === 'ball') {
      setMessageIndex((index) => (index + 1) % notes.length)
      setActivityLine('')
    } else {
      setActivityLine(ACTIVITY_LINES.stick)
    }
    if (!isGoldie || !moving) return
    const home = homePos()
    const groundY = window.innerHeight - 96
    const itemX = 40 + Math.random() * Math.max(60, window.innerWidth - 460)
    roamRef.current = {
      mode: 'fetch', phase: 'out',
      x: home.x, y: home.y, flip: true,
      target: { x: itemX + 16, y: groundY - PUP_H + 22 },
      item: { kind: prop, x: itemX, y: groundY, carried: false },
      carrying: false, dip: false, pauseUntil: 0,
    }
    setRoam({ x: home.x, y: home.y, flip: true, moving: true, carrying: false, dip: false, item: roamRef.current.item, phase: 'out' })
  }

  const startHomeActivity = (name) => {
    if (roamRef.current?.mode === 'follow') {
      const r = roamRef.current
      r.phase = 'return'
      r.target = homePos()
    }
    setActivityLine(ACTIVITY_LINES[name])
    setActivity(name)
    clearTimeout(activityTimer.current)
    activityTimer.current = setTimeout(() => setActivity(null), 4200)
  }

  const toggleWalk = () => {
    const r = roamRef.current
    if (r && r.mode === 'follow') {
      r.phase = 'return'
      r.target = homePos()
      setActivityLine(ACTIVITY_LINES.walkStop)
      return
    }
    if (r) return
    setActivity(null)
    setActivityLine(ACTIVITY_LINES.walk)
    if (!moving) return
    const home = homePos()
    if (pointerRef.current.x < -100) pointerRef.current = { x: home.x, y: home.y }
    roamRef.current = {
      mode: 'follow', phase: 'follow',
      x: home.x, y: home.y, flip: true,
      target: home, item: null, carrying: false, dip: false, pauseUntil: 0,
    }
    setRoam({ x: home.x, y: home.y, flip: true, moving: false, carrying: false, dip: false, item: null, phase: 'follow' })
  }

  const walking = roam?.phase === 'follow'
  const fetching = roam?.item && !roam.carrying ? roam.item.kind : (roam?.carrying ? roam.item?.kind : null)

  const bark = async () => {
    setBarking(true)
    setSoundError('')
    try {
      await playGoldieBark()
    } catch (error) {
      console.error('Goldie could not play a bark:', error)
      setSoundError('Goldie could not play audio. Check your browser sound permission and try again.')
    } finally {
      setBarking(false)
    }
  }

  const message = activityLine
    || (messageIndex < 0
      ? isGoldie
        ? 'Goldie lives in her little house now. Throw her ball and she will walk to fetch it. 🐶'
        : 'A little Shin-chan break? Here are our own silly notes to go with it. 📺💛'
      : notes[messageIndex].body)

  if (!isGoldie) {
    return (
      <aside className={`little-companion ${expanded ? 'is-open' : ''}`} aria-label="Cartoon corner">
        <button type="button" className="companion-toggle" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-controls="companion-play">
          <Tv size={20} aria-hidden="true" />
          <span>Cartoon break</span>
          {expanded && <ChevronDown size={16} aria-hidden="true" />}
        </button>
        {expanded && (
          <div id="companion-play" className="companion-play">
            <div className="cartoon-corner-icon"><Tv size={40} aria-hidden="true" /></div>
            <p className="companion-message" role="status" aria-live="polite">{message}</p>
            <button type="button" className="btn-ghost w-full" onClick={() => { setActivityLine(''); setMessageIndex((index) => (index + 1) % notes.length) }}>
              <Play size={15} aria-hidden="true" />
              A little nonsense
            </button>
          </div>
        )}
      </aside>
    )
  }

  const pose = roam ? '' : activity ? ` pose-${activity}` : ''
  return (
    <>
      {roam?.item && !roam.carrying && (
        <span
          className={roam.item.kind === 'ball' ? 'roam-ball' : 'roam-stick'}
          style={{ transform: `translate(${roam.item.x}px, ${roam.item.y}px)` }}
          aria-hidden="true"
        />
      )}
      {roam && (
        <div
          className={`goldie-roamer can-move ${roam.moving ? 'is-walking' : ''} ${roam.dip ? 'is-dip' : ''}`}
          style={{ transform: `translate(${roam.x}px, ${roam.y}px)` }}
          aria-hidden="true"
        >
          <div style={{ transform: `scaleX(${roam.flip ? 1 : -1})` }}>
            <GoldenPuppy />
            {roam.carrying && roam.item && (
              <span className={roam.item.kind === 'ball' ? 'carry-ball' : 'carry-stick'} />
            )}
          </div>
        </div>
      )}
      <div className={`goldie-scene ${moving ? 'can-move' : ''}`}>
        {expanded && (
          <div className="goldie-menu">
            <p className="companion-message" role="status" aria-live="polite">{message}</p>
            <div className="activity-grid">
              <button type="button" className="btn-ghost" onClick={() => startFetch('ball')} disabled={!!roam}>
                <Play size={15} aria-hidden="true" />
                {fetching === 'ball' ? 'Go, Goldie, go!' : 'Throw the ball'}
              </button>
              <button type="button" className="btn-ghost" onClick={() => startFetch('stick')} disabled={!!roam}>
                <Bone size={15} aria-hidden="true" />
                {fetching === 'stick' ? 'Go, Goldie, go!' : 'Throw the stick'}
              </button>
              <button type="button" className="btn-ghost" onClick={() => startHomeActivity('feed')}>
                <Drumstick size={15} aria-hidden="true" />
                Feed me
              </button>
              <button type="button" className="btn-ghost" onClick={() => startHomeActivity('bath')}>
                <Bath size={15} aria-hidden="true" />
                Bath time
              </button>
              <button type="button" className="btn-ghost" onClick={toggleWalk} aria-pressed={!!walking}>
                <Footprints size={15} aria-hidden="true" />
                {walking ? 'Stop the walk' : 'Take me on a walk'}
              </button>
              <button type="button" className="btn-ghost" onClick={() => startHomeActivity('rub')}>
                <Heart size={15} aria-hidden="true" />
                Belly rub
              </button>
              <button type="button" className="btn-ghost" onClick={() => startHomeActivity('nap')}>
                <Moon size={15} aria-hidden="true" />
                Nap time
              </button>
              <button type="button" className="btn-ghost" onClick={bark} disabled={barking}>
                <Volume2 size={15} aria-hidden="true" />
                {barking ? 'Woof woof!' : 'Hear Goldie woof'}
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted">Sound plays here only when tapped. Browser push notifications use your device’s sound, not custom barks.</p>
            {soundError && <p role="alert" className="mt-2 text-xs text-wine">{soundError}</p>}
          </div>
        )}
        <div className="goldie-home">
          <DogHouse />
          <div className={`home-puppy${pose}`} style={{ visibility: roam ? 'hidden' : 'visible' }}>
            <GoldenPuppy />
          </div>
          {!roam && activity === 'feed' && <span className="food-bowl" aria-hidden="true"><i /><i /><i /></span>}
          {!roam && activity === 'bath' && (
            <div className="bath-tub" aria-hidden="true">
              <span className="bath-paw paw-a" /><span className="bath-paw paw-b" />
              <span className="bath-bubble b1" /><span className="bath-bubble b2" /><span className="bath-bubble b3" />
              <div className="tub-body" />
            </div>
          )}
          {!roam && activity === 'rub' && (
            <>
              <span className="home-prop prop-float" style={{ left: '6px', top: '-6px' }} aria-hidden="true">💗</span>
              <span className="home-prop prop-float" style={{ left: '64px', top: '2px' }} aria-hidden="true">💗</span>
            </>
          )}
          {!roam && activity === 'nap' && (
            <span className="home-prop prop-float" style={{ left: '70px', top: '-8px' }} aria-hidden="true">💤</span>
          )}
        </div>
        <button type="button" className="goldie-chip" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
          <Dog size={18} aria-hidden="true" />
          <span>Goldie</span>
          {expanded && <ChevronDown size={15} aria-hidden="true" />}
        </button>
      </div>
    </>
  )
}
