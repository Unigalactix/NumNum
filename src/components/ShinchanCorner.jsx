import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Footprints, Moon, Music, PawPrint, Play, Sparkles, Star } from 'lucide-react'
import { noteCollections } from '../loveNotes'

// Shin-chan & Shiro, in the spirit of "Shiro and the Coal Town": Shin-chan
// leads, Shiro trots behind him on a short memory of his path, and Shiro
// can be sent off to dig up little treasures and carry them back.

function ShinchanFigure() {
  return (
    <svg viewBox="0 0 90 112" className="shinchan-figure" aria-hidden="true">
      <g transform="translate(37 84)"><g className="sc-leg sc-leg-a">
        <path d="M0 0v13" stroke="#ffcf9f" strokeWidth="10" strokeLinecap="round" />
        <ellipse cx="1" cy="16" rx="8" ry="4.5" fill="#4666c5" /></g></g>
      <g transform="translate(53 84)"><g className="sc-leg sc-leg-b">
        <path d="M0 0v13" stroke="#ffcf9f" strokeWidth="10" strokeLinecap="round" />
        <ellipse cx="1" cy="16" rx="8" ry="4.5" fill="#4666c5" /></g></g>
      <path d="M26 46q-9 12-6 24" fill="none" stroke="#ffcf9f" strokeWidth="9" strokeLinecap="round" />
      <path d="M64 46q9 12 6 24" fill="none" stroke="#ffcf9f" strokeWidth="9" strokeLinecap="round" />
      <rect x="24" y="40" width="42" height="31" rx="9" fill="#e2483d" />
      <rect x="25" y="64" width="40" height="21" rx="5" fill="#f6c945" />
      <circle cx="23" cy="27" r="4.5" fill="#ffd9b3" />
      <circle cx="67" cy="27" r="4.5" fill="#ffd9b3" />
      <circle cx="45" cy="24" r="21" fill="#ffd9b3" />
      <path d="M24 22a21 21 0 0 1 42 0l-1-7a22 15 0 0 0-40 0z" fill="#2b2320" />
      <rect x="28" y="16" width="13" height="5.5" rx="2.75" fill="#2b2320" transform="rotate(-8 34 19)" />
      <rect x="49" y="16" width="13" height="5.5" rx="2.75" fill="#2b2320" transform="rotate(8 56 19)" />
      <ellipse cx="35" cy="27" rx="3.1" ry="4.1" fill="#2b2320" />
      <ellipse cx="55" cy="27" rx="3.1" ry="4.1" fill="#2b2320" />
      <circle cx="36" cy="25.5" r="1.1" fill="#fff" />
      <circle cx="56" cy="25.5" r="1.1" fill="#fff" />
      <ellipse cx="28" cy="33" rx="4" ry="2.4" fill="#f2a18e" opacity="0.55" />
      <ellipse cx="62" cy="33" rx="4" ry="2.4" fill="#f2a18e" opacity="0.55" />
      <path d="M38 35q7 6 14 0q-2 6-7 6t-7-6z" fill="#8a4b38" />
    </svg>
  )
}

function ShiroFigure() {
  return (
    <svg viewBox="0 0 96 66" className="shiro-figure" aria-hidden="true">
      <g className="shiro-tilt">
        <g transform="translate(42 50)"><g className="sh-leg sh-leg-a"><rect x="-3.5" y="0" width="7" height="11" rx="3.5" fill="#fff" stroke="#ddd6d0" /></g></g>
        <g transform="translate(68 50)"><g className="sh-leg sh-leg-b"><rect x="-3.5" y="0" width="7" height="11" rx="3.5" fill="#fff" stroke="#ddd6d0" /></g></g>
        <g transform="translate(50 52)"><g className="sh-leg sh-leg-b"><rect x="-3.5" y="0" width="7" height="11" rx="3.5" fill="#fff" stroke="#ddd6d0" /></g></g>
        <g transform="translate(74 52)"><g className="sh-leg sh-leg-a"><rect x="-3.5" y="0" width="7" height="11" rx="3.5" fill="#fff" stroke="#ddd6d0" /></g></g>
        <g fill="#ffffff" stroke="#ddd6d0" strokeWidth="1.5">
          <circle cx="82" cy="28" r="8" />
          <circle cx="54" cy="38" r="17" />
          <circle cx="39" cy="42" r="12" />
          <circle cx="68" cy="42" r="12" />
          <circle cx="53" cy="27" r="13" />
          <circle cx="25" cy="29" r="14" />
          <circle cx="14" cy="22" r="7" />
        </g>
        <path d="M14 39q11 7 23 1" fill="none" stroke="#7fb069" strokeWidth="4" strokeLinecap="round" />
        <circle cx="20" cy="28" r="1.9" fill="#3a3230" />
        <circle cx="30" cy="28" r="1.9" fill="#3a3230" />
        <ellipse cx="24" cy="34" rx="2.7" ry="2" fill="#3a3230" />
        <path d="M21 39q3 2.4 6 0" fill="none" stroke="#3a3230" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    </svg>
  )
}

function NoharaHouse() {
  return (
    <svg viewBox="0 0 210 150" className="nohara-house" aria-hidden="true">
      <ellipse cx="105" cy="142" rx="100" ry="7" fill="#a8b39a" opacity="0.55" />
      <rect x="18" y="58" width="118" height="82" rx="3" fill="#f3e6cf" />
      <path d="M8 62L77 20L146 62" fill="none" stroke="#b0563a" strokeWidth="11" strokeLinecap="round" />
      <rect x="26" y="78" width="26" height="24" fill="#bcd6de" stroke="#8fa9b3" strokeWidth="2" />
      <path d="M39 78v24M26 90h26" stroke="#8fa9b3" strokeWidth="1.6" />
      <rect x="62" y="94" width="27" height="46" rx="2" fill="#7a4a35" />
      <circle cx="84" cy="118" r="2.2" fill="#f4ead8" />
      <rect x="56" y="66" width="40" height="13" rx="3" fill="#fffdf9" stroke="#c9b18c" strokeWidth="1.2" />
      <text x="76" y="75.5" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#8f4058" letterSpacing="0.5">NOHARA</text>
      <path d="M150 110L172 90L194 110" fill="none" stroke="#7fb069" strokeWidth="7" strokeLinecap="round" />
      <rect x="155" y="108" width="34" height="28" fill="#f7f2e7" />
      <path d="M165 136v-11a7 7 0 0 1 14 0v11z" fill="#43302a" />
      <rect x="160" y="96" width="24" height="9" rx="2" fill="#fffdf9" stroke="#a8b39a" strokeWidth="1" />
      <text x="172" y="103" textAnchor="middle" fontSize="6" fontWeight="700" fill="#5c7a52">SHIRO</text>
    </svg>
  )
}

const SHIN_W = 76
const SHIRO_W = 64
const SHIRO_DY = 52 // Shiro's baseline sits this far below Shin-chan's top

const TREASURES = [
  { kind: 'star', line: 'Shiro found a shiny star! Just like Coal Town — good boy, Shiro! ⭐' },
  { kind: 'chocobi', line: 'Shiro dug up a Chocobi! Shin-chan is doing a very serious happy wiggle. 🍫' },
  { kind: 'candy', line: 'Shiro found cotton candy — it looks just like him! Careful, Shiro, someone might take a bite. 🍭' },
]

const LINES = {
  snack: 'Chocobi for Shin-chan, cotton candy for Shiro. Do not mix them up — Shiro is not food. 🍫',
  dance: 'Shin-chan dance break! Shiro is supervising. 🎵',
  nap: 'Shhh… even Shin-chan sleeps sometimes. Shiro is standing guard. 💤',
  walk: 'Exploring time! Shin-chan leads the way and Shiro trots behind — walk slowly and he will follow. 🐾',
  walkStop: 'Home again. On the way, Shiro found three interesting smells and one excellent stick. 🌟',
  home: 'Shin-chan & Shiro are hanging out in the corner. Take them exploring! 🌟',
}

export default function ShinchanCorner({ animate }) {
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [expanded, setExpanded] = useState(false)
  const [activity, setActivity] = useState(null)
  const [messageIndex, setMessageIndex] = useState(-1)
  const [activityLine, setActivityLine] = useState('')
  const [roam, setRoam] = useState(null)
  const activityTimer = useRef()
  const roamRef = useRef(null)
  const pointerRef = useRef({ x: -200, y: -200 })
  const moving = animate && !reduceMotion
  const notes = noteCollections.cartoon

  const shinHome = () => ({ x: Math.max(8, window.innerWidth - 218), y: Math.max(8, window.innerHeight - 196) })
  const shiroHome = () => { const s = shinHome(); return { x: s.x + 96, y: s.y + SHIRO_DY } }

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduceMotion(media.matches)
    media.addEventListener('change', update)
    update()
    return () => media.removeEventListener('change', update)
  }, [])

  // One rAF loop walks both of them: Shin-chan toward his target, Shiro
  // toward where Shin-chan was a moment ago (a short path memory), or off
  // on his own treasure errand.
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
      const moveToward = (entity, target, speed) => {
        const dx = target.x - entity.x
        const dy = target.y - entity.y
        const dist = Math.hypot(dx, dy)
        if (dist > 6) {
          const len = Math.min(dist, speed * dt)
          entity.x += (dx / dist) * len
          entity.y += (dy / dist) * len
          if (Math.abs(dx) > 4) entity.flip = dx < 0
          entity.moving = true
          return false
        }
        entity.moving = false
        return true
      }

      if (r.mode === 'find') {
        r.shin.moving = false
        if (r.phase === 'dig' && now < r.pauseUntil) {
          r.shiro.digging = true
        } else if (r.phase === 'dig') {
          r.shiro.digging = false
          r.shiro.carrying = r.item.kind
          r.phase = 'back'
        } else if (r.phase === 'out') {
          if (moveToward(r.shiro, { x: r.item.x - 8, y: r.item.y - 20 }, 215)) {
            r.phase = 'dig'
            r.pauseUntil = now + 950
          }
        } else if (r.phase === 'back') {
          const deliver = { x: r.shin.x + 62, y: r.shin.y + SHIRO_DY }
          if (moveToward(r.shiro, deliver, 195)) {
            setActivityLine(r.item.line)
            roamRef.current = null
            setRoam(null)
            return
          }
        }
      } else {
        const leaderTarget = r.mode === 'follow'
          ? { x: pointerRef.current.x - SHIN_W / 2, y: pointerRef.current.y - 34 }
          : shinHome()
        const leaderArrived = moveToward(r.shin, leaderTarget, r.mode === 'follow' ? 122 : 142)
        if (r.shin.moving) {
          r.history.push({ x: r.shin.x, y: r.shin.y, t: now })
          if (r.history.length > 500) r.history.shift()
        }
        const trail = r.history.find((point) => point.t <= now - 850) || r.history[0]
        const shiroTarget = trail ? { x: trail.x + 62, y: trail.y + SHIRO_DY } : shiroHome()
        const shiroArrived = moveToward(r.shiro, shiroTarget, 205)
        if (r.mode === 'return' && leaderArrived && shiroArrived) {
          roamRef.current = null
          setRoam(null)
          return
        }
      }
      setRoam({
        mode: r.mode,
        shin: { ...r.shin },
        shiro: { ...r.shiro },
        item: r.phase === 'out' || r.phase === 'dig' ? r.item : null,
      })
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [roam !== null, moving])

  useEffect(() => {
    const stop = () => { roamRef.current = null; setRoam(null) }
    const pauseWhenHidden = () => { if (document.hidden) stop() }
    if (!moving) stop()
    window.addEventListener('resize', stop)
    document.addEventListener('visibilitychange', pauseWhenHidden)
    return () => {
      window.removeEventListener('resize', stop)
      document.removeEventListener('visibilitychange', pauseWhenHidden)
    }
  }, [moving])

  const startRoam = (seed) => {
    roamRef.current = seed
    setRoam({
      mode: seed.mode,
      shin: { ...seed.shin },
      shiro: { ...seed.shiro },
      item: seed.item || null,
    })
  }

  const toggleWalk = () => {
    const r = roamRef.current
    if (r && r.mode === 'follow') {
      r.mode = 'return'
      setActivityLine(LINES.walkStop)
      return
    }
    if (r) return
    setActivity(null)
    setActivityLine(LINES.walk)
    if (!moving) return
    const shin = shinHome()
    const shiro = shiroHome()
    if (pointerRef.current.x < -100) pointerRef.current = { x: shin.x, y: shin.y }
    startRoam({
      mode: 'follow', phase: null, item: null, history: [],
      shin: { x: shin.x, y: shin.y, flip: false, moving: false },
      shiro: { x: shiro.x, y: shiro.y, flip: false, moving: false, digging: false, carrying: null },
    })
  }

  const sendShiro = () => {
    if (roamRef.current) return
    setActivity(null)
    const treasure = TREASURES[Math.floor(Math.random() * TREASURES.length)]
    if (!moving) {
      setActivityLine(treasure.line)
      return
    }
    setActivityLine('Shiro is on the case — nose down, tail up! 🐽')
    const shin = shinHome()
    const shiro = shiroHome()
    const groundY = window.innerHeight - 66
    const itemX = 36 + Math.random() * Math.max(60, window.innerWidth - 420)
    startRoam({
      mode: 'find', phase: 'out', history: [],
      item: { kind: treasure.kind, line: treasure.line, x: itemX, y: groundY },
      shin: { x: shin.x, y: shin.y, flip: true, moving: false },
      shiro: { x: shiro.x, y: shiro.y, flip: true, moving: true, digging: false, carrying: null },
    })
  }

  const doActivity = (name) => {
    setActivityLine(LINES[name])
    setActivity(name)
    clearTimeout(activityTimer.current)
    activityTimer.current = setTimeout(() => setActivity(null), 4200)
  }

  const exploring = roam?.mode === 'follow'
  const message = activityLine || (messageIndex < 0 ? LINES.home : notes[messageIndex].body)

  return (
    <>
      {roam?.item && (
        <span className={`sc-treasure kind-${roam.item.kind}`} style={{ transform: `translate(${roam.item.x}px, ${roam.item.y}px)` }} aria-hidden="true" />
      )}
      {roam && (
        <>
          <div className={`sc-roamer ${roam.shin.moving ? 'is-walking' : ''}`} style={{ transform: `translate(${roam.shin.x}px, ${roam.shin.y}px)` }} aria-hidden="true">
            <div style={{ transform: `scaleX(${roam.shin.flip ? 1 : -1})` }}><ShinchanFigure /></div>
          </div>
          <div className={`shiro-roamer ${roam.shiro.moving ? 'is-walking' : ''} ${roam.shiro.digging ? 'is-digging' : ''}`} style={{ transform: `translate(${roam.shiro.x}px, ${roam.shiro.y}px)` }} aria-hidden="true">
            <div style={{ transform: `scaleX(${roam.shiro.flip ? 1 : -1})` }}>
              <ShiroFigure />
              {roam.shiro.carrying && <span className={`carry-treasure kind-${roam.shiro.carrying}`} />}
            </div>
          </div>
        </>
      )}
      <div className="goldie-scene">
        {expanded && (
          <div className="goldie-menu">
            <p className="companion-message" role="status" aria-live="polite">{message}</p>
            <div className="activity-grid">
              <button type="button" className="btn-ghost" onClick={toggleWalk} aria-pressed={!!exploring} disabled={roam?.mode === 'find'}>
                <Footprints size={15} aria-hidden="true" />
                {exploring ? 'Head home' : 'Go exploring'}
              </button>
              <button type="button" className="btn-ghost" onClick={sendShiro} disabled={!!roam}>
                <Sparkles size={15} aria-hidden="true" />
                Shiro, find it!
              </button>
              <button type="button" className="btn-ghost" onClick={() => doActivity('snack')}>
                <Star size={15} aria-hidden="true" />
                Chocobi time
              </button>
              <button type="button" className="btn-ghost" onClick={() => doActivity('dance')}>
                <Music size={15} aria-hidden="true" />
                Dance!
              </button>
              <button type="button" className="btn-ghost" onClick={() => doActivity('nap')}>
                <Moon size={15} aria-hidden="true" />
                Nap time
              </button>
              <button type="button" className="btn-ghost" onClick={() => { setActivityLine(''); setMessageIndex((index) => (index + 1) % notes.length) }}>
                <Play size={15} aria-hidden="true" />
                A little nonsense
              </button>
            </div>
          </div>
        )}
        <div className="shinchan-home">
          <NoharaHouse />
          <div className={`home-shin ${activity === 'dance' ? 'pose-dance' : ''} ${activity === 'nap' ? 'pose-nap' : ''}`} style={{ visibility: roam ? 'hidden' : 'visible' }}>
            <ShinchanFigure />
            {activity === 'snack' && <span className="sc-chocobi" aria-hidden="true" />}
          </div>
          <div className={`home-shiro ${activity === 'dance' ? 'pose-bob' : ''} ${activity === 'nap' ? 'pose-nap' : ''}`} style={{ visibility: roam ? 'hidden' : 'visible' }}>
            <ShiroFigure />
            {activity === 'snack' && <span className="sc-candy" aria-hidden="true" />}
          </div>
          {activity === 'nap' && !roam && (
            <>
              <span className="home-prop prop-float" style={{ left: '52px', top: '-4px' }} aria-hidden="true">💤</span>
              <span className="home-prop prop-float" style={{ left: '128px', top: '16px' }} aria-hidden="true">💤</span>
            </>
          )}
        </div>
        <button type="button" className="goldie-chip" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
          <PawPrint size={18} aria-hidden="true" />
          <span>Shin-chan &amp; Shiro</span>
          {expanded && <ChevronDown size={15} aria-hidden="true" />}
        </button>
      </div>
    </>
  )
}
