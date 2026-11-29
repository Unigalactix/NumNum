import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Bath, Bone, ChevronDown, Dog, Drumstick, Footprints, Heart, Moon, Play, Tv, Volume2 } from 'lucide-react'
import { noteCollections } from '../loveNotes'
import { playGoldieBark } from '../lib/goldieSound'

function GoldenPuppy() {
  return (
    <svg viewBox="0 0 130 100" className="golden-puppy" aria-hidden="true">
      <path className="puppy-tail" d="M94 68Q124 48 116 32" fill="none" stroke="#dba347" strokeWidth="11" strokeLinecap="round" />
      <ellipse cx="78" cy="70" rx="32" ry="20" fill="#e8b85d" />
      <path d="M60 78v13M88 78v13" stroke="#dba347" strokeWidth="13" strokeLinecap="round" />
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
    </svg>
  )
}

const ACTIVITY_LINES = {
  stick: 'A stick! Even better than the ball. Goldie is off! 🪵🐾',
  feed: 'Nom nom nom… Goldie says thank you for dinner. 🍗',
  bath: 'Splash splash! Somebody is all clean and fluffy now. 🛁',
  rub: 'Belly up! That is the happiest puppy in the whole world. 💗',
  nap: 'Shhh… Goldie is dreaming of mango mochi. 💤',
  walk: 'Walkies! Goldie will follow your cursor anywhere. 🦮',
  walkStop: 'Walk over. Goldie is happily tired now. 🐾',
}

const YARD_PROPS = {
  feed: [{ emoji: '🍗', left: '18px', bottom: '6px' }],
  bath: [
    { emoji: '🫧', left: '30px', top: '2px' },
    { emoji: '🫧', left: '74px', top: '14px' },
    { emoji: '🫧', left: '52px', top: '0px' },
  ],
  rub: [
    { emoji: '💗', left: '26px', top: '4px' },
    { emoji: '💗', left: '80px', top: '12px' },
  ],
  nap: [{ emoji: '💤', left: '84px', top: '0px' }],
}

export default function LittleCompanion({ kind, animate }) {
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [expanded, setExpanded] = useState(false)
  const [fetching, setFetching] = useState(false)
  const [fetchProp, setFetchProp] = useState('ball')
  const [activity, setActivity] = useState(null)
  const [walking, setWalking] = useState(false)
  const [messageIndex, setMessageIndex] = useState(-1)
  const [activityLine, setActivityLine] = useState('')
  const [travel, setTravel] = useState(0)
  const [barking, setBarking] = useState(false)
  const [soundError, setSoundError] = useState('')
  const [pupPos, setPupPos] = useState({ x: -200, y: -200 })
  const [pupFlip, setPupFlip] = useState(false)
  const [pupMoving, setPupMoving] = useState(false)
  const timer = useRef()
  const activityTimer = useRef()
  const posRef = useRef({ x: -200, y: -200 })
  const targetRef = useRef({ x: -200, y: -200 })
  const moving = animate && !reduceMotion
  const isGoldie = kind === 'goldie'
  const notes = noteCollections[isGoldie ? 'goldie' : 'cartoon']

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
    setFetching(false)
    setActivity(null)
    setWalking(false)
    setMessageIndex(-1)
    setActivityLine('')
    return () => {
      clearTimeout(timer.current)
      clearTimeout(activityTimer.current)
    }
  }, [kind])

  useEffect(() => {
    const stop = () => {
      clearTimeout(timer.current)
      setFetching(false)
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

  // Walkies: Goldie trots after the cursor, easing toward it and turning
  // to face the way she is going.
  useEffect(() => {
    if (!walking || !moving) return undefined
    const onMove = (event) => {
      targetRef.current = { x: event.clientX, y: event.clientY }
      if (posRef.current.x < -100) {
        posRef.current = { x: event.clientX, y: event.clientY }
      }
    }
    window.addEventListener('pointermove', onMove)
    let raf
    const step = () => {
      const pos = posRef.current
      const target = targetRef.current
      const dx = target.x - pos.x
      const dy = target.y - pos.y
      pos.x += dx * 0.07
      pos.y += dy * 0.07
      if (Math.abs(dx) > 6) setPupFlip(dx < 0)
      setPupMoving(Math.abs(dx) + Math.abs(dy) > 14)
      setPupPos({ x: pos.x, y: pos.y })
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [walking, moving])

  const startFetch = (prop) => {
    if (fetching) return
    setWalking(false)
    setActivity(null)
    if (prop === 'ball') {
      setMessageIndex((index) => (index + 1) % notes.length)
      setActivityLine('')
    } else {
      setActivityLine(ACTIVITY_LINES.stick)
    }
    if (isGoldie && moving && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setFetchProp(prop)
      setTravel(Math.max(0, document.documentElement.clientWidth - 150))
      setFetching(true)
      timer.current = setTimeout(() => setFetching(false), 4400)
    }
  }

  const startYardActivity = (name) => {
    setWalking(false)
    setActivityLine(ACTIVITY_LINES[name])
    setActivity(name)
    clearTimeout(activityTimer.current)
    activityTimer.current = setTimeout(() => setActivity(null), 3600)
  }

  const toggleWalk = () => {
    if (walking) {
      setWalking(false)
      setActivityLine(ACTIVITY_LINES.walkStop)
    } else {
      setActivity(null)
      setActivityLine(ACTIVITY_LINES.walk)
      setWalking(true)
    }
  }

  const play = () => startFetch('ball')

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
        ? 'Throw a ball and watch Goldie fetch it across your screen. 🐶🎾'
        : 'A little Shin-chan break? Here are our own silly notes to go with it. 📺💛'
      : notes[messageIndex].body)

  return (
    <>
    {isGoldie && fetching && moving && (
      <div className="goldie-runway can-move" aria-hidden="true">
        <motion.div className="goldie-runner" initial={{ x: 0 }} animate={{ x: [0, -travel, -travel, 0] }} transition={{ duration: 4.4, times: [0, 0.44, 0.56, 1], ease: 'easeInOut' }}>
          <motion.div animate={{ scaleX: [1, 1, -1, -1] }} transition={{ duration: 4.4, times: [0, 0.46, 0.54, 1] }}>
            <GoldenPuppy />
          </motion.div>
        </motion.div>
        {fetchProp === 'ball' ? (
          <motion.span className="runway-ball" initial={{ x: 0, y: 0 }} animate={{ x: [0, -travel, -travel, 0], y: [0, -70, -30, -30] }} transition={{ duration: 4.4, times: [0, 0.25, 0.56, 1], ease: 'easeInOut' }} />
        ) : (
          <motion.span className="runway-stick" initial={{ x: 0, y: 0, rotate: 24 }} animate={{ x: [0, -travel, -travel, 0], y: [0, -64, -26, -26], rotate: [24, 200, 340, 340] }} transition={{ duration: 4.4, times: [0, 0.25, 0.56, 1], ease: 'easeInOut' }} />
        )}
      </div>
    )}
    {isGoldie && walking && moving && (
      <div
        className={`goldie-follower can-move ${pupMoving ? 'is-walking' : ''}`}
        style={{ transform: `translate(${pupPos.x - 48}px, ${pupPos.y - 6}px)` }}
        aria-hidden="true"
      >
        <div style={{ transform: `scaleX(${pupFlip ? 1 : -1})` }}>
          <GoldenPuppy />
        </div>
      </div>
    )}
    <aside className={`little-companion ${expanded ? 'is-open' : ''}`} aria-label={isGoldie ? 'Goldie puppy companion' : 'Cartoon corner'}>
      <button type="button" className="companion-toggle" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-controls="companion-play">
        {isGoldie ? <Dog size={20} aria-hidden="true" /> : <Tv size={20} aria-hidden="true" />}
        <span>{isGoldie ? 'Goldie' : 'Cartoon break'}</span>
        {expanded && <ChevronDown size={16} aria-hidden="true" />}
      </button>
      {expanded && (
        <div id="companion-play" className="companion-play">
          {isGoldie ? (
            <div className={`puppy-yard ${moving ? 'can-move' : ''}`}>
              <div
                className={`puppy-walk ${activity ? `is-${activity}` : ''}`}
                style={{ visibility: fetching ? 'hidden' : 'visible' }}
              >
                <GoldenPuppy />
              </div>
              {activity && (YARD_PROPS[activity] || []).map((prop, i) => (
                <span key={i} className="puppy-prop prop-float" style={{ left: prop.left, top: prop.top, bottom: prop.bottom }} aria-hidden="true">
                  {prop.emoji}
                </span>
              ))}
            </div>
          ) : (
            <div className="cartoon-corner-icon"><Tv size={40} aria-hidden="true" /></div>
          )}
          <p className="companion-message" role="status" aria-live="polite">
            {message}
          </p>
          {isGoldie ? (
            <>
              <div className="activity-grid">
                <button type="button" className="btn-ghost" onClick={() => startFetch('ball')} disabled={fetching}>
                  <Play size={15} aria-hidden="true" />
                  {fetching && fetchProp === 'ball' ? 'Go, Goldie, go!' : 'Throw the ball'}
                </button>
                <button type="button" className="btn-ghost" onClick={() => startFetch('stick')} disabled={fetching}>
                  <Bone size={15} aria-hidden="true" />
                  {fetching && fetchProp === 'stick' ? 'Go, Goldie, go!' : 'Throw the stick'}
                </button>
                <button type="button" className="btn-ghost" onClick={() => startYardActivity('feed')}>
                  <Drumstick size={15} aria-hidden="true" />
                  Feed me
                </button>
                <button type="button" className="btn-ghost" onClick={() => startYardActivity('bath')}>
                  <Bath size={15} aria-hidden="true" />
                  Bath time
                </button>
                <button type="button" className="btn-ghost" onClick={toggleWalk} aria-pressed={walking}>
                  <Footprints size={15} aria-hidden="true" />
                  {walking ? 'Stop the walk' : 'Take me on a walk'}
                </button>
                <button type="button" className="btn-ghost" onClick={() => startYardActivity('rub')}>
                  <Heart size={15} aria-hidden="true" />
                  Belly rub
                </button>
                <button type="button" className="btn-ghost" onClick={() => startYardActivity('nap')}>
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
            </>
          ) : (
            <button type="button" className="btn-ghost w-full" onClick={play} disabled={fetching}>
              <Play size={15} aria-hidden="true" />
              A little nonsense
            </button>
          )}
        </div>
      )}
    </aside>
    </>
  )
}
