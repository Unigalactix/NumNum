import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  CalendarHeart,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Play,
} from 'lucide-react'
import { content } from '../content'
import { useSound } from '../hooks/useSound'
import { gentle, pageTransition, tap } from '../lib/motion'
import Modal from './Modal'
import OnThisDay from './OnThisDay'

const DAY_MS = 24 * 60 * 60 * 1000

function daysSince(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number)
  const today = new Date()
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  const eventUtc = Date.UTC(year, month - 1, day)
  return Math.max(0, Math.floor((todayUtc - eventUtc) / DAY_MS))
}

function momentAnchor(date) {
  return `moment-${date.replace(/[^a-z0-9]+/gi, '-')}`
}

const MONTH_INDEX = {
  January: 0, February: 1, March: 2, April: 3, May: 4, June: 5,
  July: 6, August: 7, September: 8, October: 9, November: 10, December: 11,
}

function momentIso(dateText) {
  const match = /^([A-Za-z]+) (\d+)(?:st|nd|rd|th).*?(\d{4})$/.exec(dateText.trim())
  if (!match || !(match[1] in MONTH_INDEX)) return null
  const month = String(MONTH_INDEX[match[1]] + 1).padStart(2, '0')
  const day = String(Number(match[2])).padStart(2, '0')
  return `${match[3]}-${month}-${day}`
}

function chapterFor(chapters, iso) {
  if (!iso) return null
  let current = null
  for (const chapter of chapters) {
    if (chapter.from <= iso) current = chapter
  }
  return current
}

// A smooth curve through the moment points (Catmull-Rom as cubic Beziers),
// so the story reads as one flowing journey rather than a straight line.
const TILE_TINTS = ['bg-[#f6e9ed]', 'bg-[#e4eee8]', 'bg-[#ece7f2]', 'bg-[#f7e8dc]']

function smoothPath(points) {
  if (points.length < 2) return ''
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[Math.min(points.length - 1, i + 2)]
    const c1x = p1.x + (p2.x - p0.x) / 6
    const c1y = p1.y + (p2.y - p0.y) / 6
    const c2x = p2.x - (p3.x - p1.x) / 6
    const c2y = p2.y - (p3.y - p1.y) / 6
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
  }
  return d
}

export default function HistoryOfUs({ onClose }) {
  const play = useSound()
  const reduceMotion = useReducedMotion()
  const moments = content.history || []
  const favorites = content.favorites || []
  const places = content.places || []
  const storyStart =
    moments.find((moment) => moment.countLabel === 'since we matched')?.since ||
    '2026-04-03'
  const daysTogether = daysSince(storyStart)
  const chapters = content.historyChapters || []
  const timeline = []
  let lastChapterId = null
  moments.forEach((moment, index) => {
    const chapter = chapterFor(chapters, momentIso(moment.date))
    if (chapter && chapter.id !== lastChapterId) {
      timeline.push({ type: 'chapter', chapter })
      lastChapterId = chapter.id
    }
    timeline.push({ type: 'moment', moment, index })
  })

  const [photosOnly, setPhotosOnly] = useState(false)
  const photoMoments = moments.filter((moment) => moment.image || moment.images?.length > 0)

  const jumpToMoment = (date) => {
    play('click')
    const scroll = () => {
      document
        .getElementById(momentAnchor(date))
        ?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' })
    }
    if (photosOnly) {
      setPhotosOnly(false)
      setTimeout(scroll, 90)
      return
    }
    scroll()
  }
  const timelineRef = useRef(null)
  const articleRefs = useRef([])
  const [flow, setFlow] = useState({ points: [], path: '' })

  // Measure the laid-out cards and weave the story path between them.
  // Layout offsets ignore the entrance transforms, so the curve stays
  // true while the cards animate in.
  useLayoutEffect(() => {
    const measure = () => {
      const container = timelineRef.current
      if (!container) return
      const width = container.clientWidth
      if (width === 0) return
      const height = container.clientHeight
      const mobile = width < 640
      const cardW = Math.min(width / 2 - 32, 544)
      const inset = Math.min(cardW + 42, width / 2 - 14)
      const points = []
      moments.forEach((_, i) => {
        const el = articleRefs.current[i]
        if (!el) return
        let y = 0
        let node = el
        while (node && node !== container) {
          y += node.offsetTop
          node = node.offsetParent
        }
        const x = mobile ? (i % 2 === 0 ? 19 : 43) : i % 2 === 0 ? inset : width - inset
        points.push({ x, y: y + el.offsetHeight / 2 })
      })
      if (points.length === 0) {
        setFlow({ points: [], path: '' })
        return
      }
      const start = { x: mobile ? 31 : width / 2, y: 0 }
      const end = { x: points[points.length - 1].x, y: height - 4 }
      setFlow({ points, path: smoothPath([start, ...points, end]) })
    }
    measure()
    const observer = new ResizeObserver(measure)
    if (timelineRef.current) observer.observe(timelineRef.current)
    window.addEventListener('resize', measure)
    const settle = setTimeout(measure, 700)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
      clearTimeout(settle)
    }
  }, [moments])

  const [selectedImage, setSelectedImage] = useState(null)
  const [photoIndex, setPhotoIndex] = useState(0)
  const photoCount = selectedImage
    ? (selectedImage.images || [selectedImage]).length
    : 0

  useEffect(() => {
    if (!selectedImage || photoCount <= 1 || reduceMotion) return undefined
    const timer = setInterval(() => {
      setPhotoIndex((index) => (index + 1) % photoCount)
    }, 3500)
    return () => clearInterval(timer)
  }, [selectedImage, photoCount, photoIndex, reduceMotion])

  return (
    <div className="mx-auto w-full max-w-[1720px] overflow-x-hidden px-5 pb-24 pt-10 sm:px-8 sm:pt-14 xl:px-12">
      <motion.button
        whileTap={tap}
        onClick={() => {
          play('click')
          onClose()
        }}
        className="icon-button mb-8"
        aria-label="Back to home"
        title="Back to home"
      >
        <ArrowLeft size={19} aria-hidden="true" />
      </motion.button>

      <motion.header {...pageTransition} className="max-w-3xl">
        <span className="grid h-11 w-11 place-items-center rounded-lg bg-blush/70 text-wine">
          <CalendarHeart size={21} strokeWidth={1.7} aria-hidden="true" />
        </span>
        <p className="editorial-label mt-7">Our chronology</p>
        <h1 className="mt-2 font-display text-5xl leading-none text-ink sm:text-6xl">History of Us</h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
          The dates we return to, and all the little moments that made them ours.
        </p>
      </motion.header>

      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 18, filter: 'blur(6px)' }}
        whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        viewport={{ once: true, amount: 0.5 }}
        transition={reduceMotion ? { duration: 0 } : gentle}
        className="mt-10 border-y border-[#e4dde0] py-6"
        aria-label="Our story in numbers"
      >
        <div className="flex flex-wrap items-end gap-x-12 gap-y-5">
          <div>
            <p className="font-display text-5xl leading-none text-wine sm:text-6xl">
              {daysTogether}
            </p>
            <p className="editorial-label mt-2">Days of us — since we matched</p>
          </div>
          <div>
            <p className="font-display text-3xl leading-none text-ink">{moments.length}</p>
            <p className="editorial-label mt-2">Moments kept</p>
          </div>
          <div>
            <p className="font-display text-3xl leading-none text-ink">{places.length}</p>
            <p className="editorial-label mt-2">Places we’ve been</p>
          </div>
        </div>
      </motion.section>

      <OnThisDay moments={moments} onJump={jumpToMoment} />

      {favorites.length > 0 && (
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 18, filter: 'blur(6px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, amount: 0.5 }}
          transition={reduceMotion ? { duration: 0 } : gentle}
          className="mt-10 border-y border-[#e4dde0] py-6"
          aria-labelledby="favorite-things-title"
        >
          <h2 id="favorite-things-title" className="editorial-label">
            Num Num’s favorite things
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {favorites.map((favorite) => (
              <div
                key={favorite.label}
                className="flex items-center gap-3 text-sm font-semibold text-ink"
              >
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-white text-lg shadow-soft" aria-hidden="true">{favorite.emoji}</span>
                {favorite.label}
              </div>
            ))}
          </div>
        </motion.section>
      )}

      <div className="mt-14 flex flex-wrap items-center justify-between gap-3">
        <p className="editorial-label">{photosOnly ? 'The gallery — every photo moment' : 'The timeline — our story so far'}</p>
        <div className="view-toggle flex gap-2" role="group" aria-label="Story view">
          <button type="button" className="btn-ghost !px-3" aria-pressed={!photosOnly} onClick={() => { play('click'); setPhotosOnly(false) }}>
            All moments
          </button>
          <button type="button" className="btn-ghost !px-3" aria-pressed={photosOnly} onClick={() => { play('click'); setPhotosOnly(true) }}>
            <ImageIcon size={15} aria-hidden="true" />
            Photos only · {photoMoments.length}
          </button>
        </div>
      </div>

      {photosOnly && (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {photoMoments.map((moment, i) => {
            const photos = moment.images || [moment]
            const first = photos[0]
            return (
              <motion.button
                key={`${moment.date}-${moment.title}`}
                type="button"
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={reduceMotion ? { duration: 0 } : { ...gentle, delay: (i % 4) * 0.05 }}
                onClick={() => {
                  play('click')
                  setPhotoIndex(0)
                  setSelectedImage(moment)
                }}
                className="surface group overflow-hidden rounded-xl text-left"
              >
                <span className="relative block overflow-hidden">
                  <img
                    src={`${import.meta.env.BASE_URL}${first.image}`}
                    alt={first.imageAlt || ''}
                    loading="lazy"
                    className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  {photos.length > 1 && (
                    <span className="absolute bottom-2.5 right-2.5 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white">
                      {photos.length} photos
                    </span>
                  )}
                  {photos.some((photo) => photo.video) && (
                    <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white">
                      <Play size={12} aria-hidden="true" /> Video
                    </span>
                  )}
                </span>
                <span className="block p-4">
                  <span className="editorial-label text-wine">{moment.date}</span>
                  <span className="mt-1.5 block font-display text-lg leading-tight text-ink">
                    {moment.emoji} {moment.title}
                  </span>
                </span>
              </motion.button>
            )
          })}
        </div>
      )}

      <div className={`relative mt-6 ${photosOnly ? 'hidden' : ''}`} ref={timelineRef}>
        <svg className="pointer-events-none absolute inset-0 z-0 h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="story-flow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8f4058" />
              <stop offset="35%" stopColor="#b98a5e" />
              <stop offset="68%" stopColor="#81916b" />
              <stop offset="100%" stopColor="#8f4058" />
            </linearGradient>
          </defs>
          {flow.path && (
            <>
              <path d={flow.path} fill="none" stroke="url(#story-flow)" strokeWidth="8" strokeLinecap="round" opacity="0.13" />
              <path d={flow.path} fill="none" stroke="url(#story-flow)" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
            </>
          )}
        </svg>
        {flow.points.map((point, i) => (
          <span
            key={i}
            className="absolute z-20 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-wine ring-4 ring-porcelain"
            style={{ left: point.x, top: point.y }}
            aria-hidden="true"
          />
        ))}

        <div className="relative z-10 space-y-6">
          {timeline.map((item) => {
            if (item.type === 'chapter') {
              const chapter = item.chapter
              return (
                <motion.div
                  key={`chapter-${chapter.id}`}
                  initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={reduceMotion ? { duration: 0 } : gentle}
                  className="relative z-10 py-3 text-center"
                >
                  <div className="mx-auto inline-block bg-porcelain px-5">
                    <p className="editorial-label text-wine">{chapter.label}</p>
                    <h2 className="mt-1 font-display text-3xl text-ink">{chapter.title}</h2>
                    <p className="mt-1 text-sm italic leading-relaxed text-muted">{chapter.line}</p>
                  </div>
                </motion.div>
              )
            }
            const { moment, index } = item
            const right = index % 2 === 1
            return (
              <motion.article
                key={`${moment.date}-${moment.title}`}
                id={momentAnchor(moment.date)}
                ref={(el) => { articleRefs.current[index] = el }}
                initial={
                  reduceMotion
                    ? false
                    : {
                        opacity: 0,
                        x: right ? 36 : -36,
                        y: 20,
                        scale: 0.96,
                        filter: 'blur(7px)',
                      }
                }
                whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, filter: 'blur(0px)' }}
                viewport={{ once: true, amount: 0.35 }}
                transition={reduceMotion ? { duration: 0 } : gentle}
                className={`relative grid items-center pl-14 sm:grid-cols-2 sm:pl-0 ${
                  right ? 'sm:[&>div]:col-start-2 sm:[&>div]:ml-8 sm:[&>div]:justify-self-end' : 'sm:[&>div]:mr-8 sm:[&>div]:justify-self-start'
                }`}
              >
                <div className="surface w-full max-w-[34rem] rounded-xl p-5 text-left sm:p-6">
                  {!moment.image && !(moment.images?.length > 0) && (
                    <div
                      className={`mb-4 grid h-28 place-items-center rounded-lg ring-1 ring-inset ring-black/5 ${TILE_TINTS[index % TILE_TINTS.length]}`}
                      aria-hidden="true"
                    >
                      <span className="text-5xl">{moment.emoji}</span>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    {(moment.image || moment.images?.length > 0) && (
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blush/55 text-lg">{moment.emoji}</span>
                    )}
                    <div>
                      <p className="editorial-label text-wine">
                        {moment.date}
                      </p>
                      <h3 className="mt-2 font-display text-xl leading-tight text-ink">{moment.title}</h3>
                      {moment.detail && (
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                          {moment.detail}
                        </p>
                      )}
                      {moment.since && (
                        <p className="mt-4 border-l-2 border-wine/35 pl-3 text-xs font-semibold text-wine">
                          {daysSince(moment.since)} days {moment.countLabel}
                        </p>
                      )}
                      {(moment.image || moment.images?.length > 0) && (
                        <button
                          type="button"
                          onClick={() => {
                            play('click')
                            setPhotoIndex(0)
                            setSelectedImage(moment)
                          }}
                          className="btn-ghost mt-4 text-sm"
                        >
                          <ImageIcon size={16} aria-hidden="true" />
                          {moment.imageLabel || 'View photo'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

              </motion.article>
            )
          })}
        </div>
      </div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={reduceMotion ? { duration: 0 } : gentle}
        className="mt-14 text-center font-display text-3xl italic text-wine"
      >
        And we’re only getting started.
      </motion.div>

      <Modal open={!!selectedImage} onClose={() => setSelectedImage(null)} wide>
        {selectedImage && (
          <div>
            <p className="editorial-label pr-12 text-wine">{selectedImage.date}</p>
            <h2 className="mt-2 pr-12 font-display text-3xl leading-tight text-ink">
              {selectedImage.title}
            </h2>
            {(() => {
              const photos = selectedImage.images || [selectedImage]
              if (photos.length <= 1) {
                const [photo] = photos
                if (photo.video) {
                  return (
                    <video
                      key={photo.video}
                      src={`${import.meta.env.BASE_URL}${photo.video}`}
                      poster={`${import.meta.env.BASE_URL}${photo.image}`}
                      controls
                      autoPlay
                      playsInline
                      aria-label={photo.imageAlt || ''}
                      className="mt-5 max-h-[72vh] w-full rounded-lg bg-black object-contain"
                    />
                  )
                }
                return (
                  <img
                    key={photo.image}
                    src={`${import.meta.env.BASE_URL}${photo.image}`}
                    alt={photo.imageAlt || ''}
                    className="mt-5 max-h-[72vh] w-full rounded-lg object-contain"
                  />
                )
              }
              const activeIndex = Math.min(photoIndex, photos.length - 1)
              const photo = photos[activeIndex]
              const goTo = (index) => {
                play('click')
                setPhotoIndex(
                  ((index % photos.length) + photos.length) % photos.length,
                )
              }
              return (
                <div>
                  <div className="relative mt-5 overflow-hidden rounded-lg">
                    {photo.video ? (
                      <video
                        key={photo.video}
                        src={`${import.meta.env.BASE_URL}${photo.video}`}
                        poster={`${import.meta.env.BASE_URL}${photo.image}`}
                        controls
                        autoPlay
                        playsInline
                        aria-label={photo.imageAlt || ''}
                        className="max-h-[62vh] w-full rounded-lg bg-black object-contain"
                      />
                    ) : (
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.img
                          key={photo.image}
                          src={`${import.meta.env.BASE_URL}${photo.image}`}
                          alt={photo.imageAlt || ''}
                          initial={
                            reduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, x: 48 }
                          }
                          animate={{ opacity: 1, x: 0 }}
                          exit={
                            reduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, x: -48 }
                          }
                          transition={{
                            duration: reduceMotion ? 0.15 : 0.35,
                            ease: 'easeOut',
                          }}
                          className="max-h-[62vh] w-full rounded-lg object-contain"
                        />
                      </AnimatePresence>
                    )}
                    <button
                      type="button"
                      onClick={() => goTo(activeIndex - 1)}
                      aria-label="Previous photo"
                      className="icon-button absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 shadow-soft"
                    >
                      <ChevronLeft size={19} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => goTo(activeIndex + 1)}
                      aria-label="Next photo"
                      className="icon-button absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 shadow-soft"
                    >
                      <ChevronRight size={19} aria-hidden="true" />
                    </button>
                    <span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white">
                      {activeIndex + 1} / {photos.length}
                    </span>
                  </div>
                  <div className="mt-4 flex justify-center gap-2">
                    {photos.map((dotPhoto, index) => (
                      <button
                        key={dotPhoto.image}
                        type="button"
                        onClick={() => goTo(index)}
                        aria-label={`Show photo ${index + 1}`}
                        className={`h-2.5 rounded-full transition-all ${
                          index === activeIndex
                            ? 'w-6 bg-wine'
                            : 'w-2.5 bg-wine/30'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )
            })()}
          </div>
        )}
      </Modal>
    </div>
  )
}