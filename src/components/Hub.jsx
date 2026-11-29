import { Suspense, lazy, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Box,
  Brain,
  Candy,
  Check,
  ChevronDown,
  CircleDot,
  Crosshair,
  Grid2X2,
  Grid3X3,
  Heart,
  KeyRound,
  ListChecks,
  MailOpen,
  Palette,
  Puzzle,
  Route,
  Search,
  Sparkles,
  Target,
} from 'lucide-react'
import { content, stickerPages } from '../content'
import { loveNoteForSlot } from '../loveNotes'
import OnThisDay from './OnThisDay'
const RealMap = lazy(() => import('./RealMap'))
import { DAILY_GAME_COUNT, useStore } from '../store'
import { useSound } from '../hooks/useSound'
import { gentle, tap } from '../lib/motion'

const GAMES = [
  { id: 'memory', icon: Brain, title: 'Memory of Us', desc: 'Match every pair' },
  { id: 'quiz', icon: ListChecks, title: 'How Well You Know Us', desc: 'A little quiz' },
  { id: 'scratch', icon: Sparkles, title: 'A Secret For You', desc: 'Scratch to reveal' },
  { id: 'pinpoint', icon: Target, title: 'Pinpoint Us', desc: 'Guess from five clues' },
  { id: 'tango', icon: Grid3X3, title: 'Hearts & Stars', desc: 'Fill the logic grid' },
]

const BONUS = [
  { id: 'puzzle', icon: Puzzle, title: 'Piece Us Together', desc: 'Solve the picture' },
  { id: 'lovemeter', icon: Heart, title: 'The Love Meter', desc: 'See how much' },
  { id: 'sudoku', icon: Grid2X2, title: 'Mini Sudoku', desc: 'One through six' },
  { id: 'zip', icon: Route, title: 'Zip', desc: 'Trace one perfect path' },
  { id: 'wend', icon: Search, title: 'Wend', desc: 'Find the hidden words' },
  { id: 'patches', icon: Palette, title: 'Patches', desc: 'Color every region' },
  { id: 'arrowtrail', icon: CircleDot, title: 'Arrow Trail', desc: 'Turn every arrow' },
  { id: 'sweetmatch', icon: Candy, title: 'Sweet Match', desc: 'Match the treats' },
  { id: 'pocketblocks', icon: Box, title: 'Pocket Blocks', desc: 'Clear three lines' },
  { id: 'duckhunt', icon: Crosshair, title: 'Mini Duck Hunt', desc: 'Catch ten targets' },
]

const COUPLE_GAMES = [
  { id: 'couple-ludo', icon: CircleDot, title: 'Ludo', desc: 'Bring every piece home', players: '2–4 players' },
  { id: 'couple-catan', icon: Grid2X2, title: 'Catan', desc: 'Trade, build, and settle', players: '3–4 players' },
  { id: 'couple-snakes', icon: Route, title: 'Snakes & Ladders', desc: 'Race to square 100', players: '2–4 players' },
  { id: 'couple-chess', icon: Grid3X3, title: 'Chess', desc: 'A classic match for two', players: '2 players' },
]

const ALL_GAMES = [...GAMES, ...BONUS]
const GAME_BY_ID = Object.fromEntries(ALL_GAMES.map((game) => [game.id, game]))

function GameGrid({ games, completed, required = false, onOpenGame, play }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {games.map((game, index) => {
        const isDone = !!completed[game.id]
        const Icon = game.icon
        return (
          <motion.button
            key={game.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.07 }}
            whileHover={{ y: -3 }}
            whileTap={tap}
            onClick={() => {
              play('click')
              onOpenGame(game.id)
            }}
            className={`surface group relative min-h-44 w-full rounded-xl p-5 text-left transition-colors hover:border-wine/35 ${
              required ? 'border-wine/25' : ''
            }`}
          >
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-blush/65 text-wine transition-colors group-hover:bg-wine group-hover:text-white">
              <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <h3 className="mt-7 font-display text-xl leading-tight text-ink">{game.title}</h3>
            <p className="mt-1 text-sm text-muted">{game.desc}</p>
            <span className={`absolute right-4 top-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase ${
              isDone ? 'text-sage' : required ? 'text-wine' : 'text-muted'
            }`} style={{ letterSpacing: '0.08em' }}>
              {isDone ? <Check size={13} /> : required ? <KeyRound size={13} /> : null}
              {isDone ? 'done' : required ? 'required' : 'play'}
            </span>
          </motion.button>
        )
      })}
    </div>
  )
}

export default function Hub({
  onOpenGame,
  onOpenFinale,
  onJumpToMoment,
}) {
  const play = useSound()
  const [lockHint, setLockHint] = useState(false)
  const [otherGamesOpen, setOtherGamesOpen] = useState(false)
  const completed = useStore((s) => s.completed)
  const challengeIds = useStore((s) => s.challengeIds)
  const requiredGames = challengeIds.map((id) => GAME_BY_ID[id]).filter(Boolean)
  const requiredIds = new Set(challengeIds)
  const otherGames = ALL_GAMES.filter((game) => !requiredIds.has(game.id))
  const doneCount = challengeIds.filter((id) => completed[id]).length
  const allDone = doneCount === DAILY_GAME_COUNT
  // The Love Letter opens when it's awaiting a new letter, or once all games are done.
  const finaleReady = allDone || !!content.finale.awaiting

  // The Today strip: today's love note, the days-together count, and a
  // polaroid keepsake that rotates with the calendar.
  const now = new Date()
  const epochDay = Math.floor(Date.now() / 86400000)
  const period = now.getHours() < 12 ? 'morning' : now.getHours() < 18 ? 'afternoon' : 'night'
  const todayNote = loveNoteForSlot(epochDay, period)
  const storyStart = (content.history || []).find((moment) => moment.countLabel === 'since we matched')?.since || '2026-04-03'
  const [startYear, startMonth, startDay] = storyStart.split('-').map(Number)
  const daysTogether = Math.max(0, Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(startYear, startMonth - 1, startDay)) / 86400000))
  const todayLabel = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
  const keepsakePage = stickerPages.find((page) => page.key === 'photo-memories')
  const polaroidSticker = keepsakePage?.stickers[epochDay % keepsakePage.stickers.length]
  const polaroidName = (polaroidSticker?.file.split('/').pop() || '').replace(/^photo-/, '').replace(/\.png$/, '')
  const polaroidMatch = (content.history || [])
    .flatMap((moment) => [moment.image, ...(moment.images || []).map((photo) => photo.image)]
      .filter(Boolean)
      .map((path) => ({ path, moment })))
    .find(({ path }) => path.split('/').pop().replace(/\.(jpg|png)$/, '') === polaroidName)
  const polaroidMoment = polaroidMatch?.moment
  const polaroidSrc = polaroidMatch?.path || `assets/${polaroidName}.jpg`

  return (
    <div className="mx-auto w-full max-w-[1720px] px-5 pb-24 pt-10 sm:px-8 sm:pt-14 xl:px-12">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid gap-7 border-b border-[#e4dde0] pb-10 md:grid-cols-[1fr_auto] md:items-end"
      >
        <div>
          <p className="editorial-label">Our private archive</p>
          <h1 className="mt-3 max-w-2xl font-display text-5xl leading-[0.98] text-ink sm:text-6xl">
            A little world, kept for us.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
            {content.site.tagline}
          </p>
        </div>
        <div className="min-w-60">
          <div className="flex items-center justify-between text-sm font-semibold text-ink">
            <span>Today’s progress</span>
            <span>{doneCount} of {DAILY_GAME_COUNT}</span>
          </div>
          <div className="mt-3 flex gap-2" aria-label={`${doneCount} of ${DAILY_GAME_COUNT} games complete`}>
            {challengeIds.map((id) => (
              <motion.span
                key={id}
                animate={{ scale: completed[id] ? [1, 1.08, 1] : 1 }}
                className={`h-1.5 flex-1 rounded-full ${completed[id] ? 'bg-wine' : 'bg-[#ddd5d8]'}`}
              />
            ))}
          </div>
        </div>
      </motion.header>

      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-10 grid gap-5 lg:grid-cols-[1fr_300px]"
        aria-labelledby="today-title"
      >
        <div className="surface rounded-xl p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="editorial-label text-wine">{todayLabel}</p>
              <h2 id="today-title" className="mt-1 font-display text-3xl text-ink">Today, for you</h2>
            </div>
            <div className="text-right">
              <p className="font-display text-4xl leading-none text-wine">{daysTogether}</p>
              <p className="editorial-label mt-1">Days of us</p>
            </div>
          </div>
          <div className="mt-5 border-t border-[#e4dde0] pt-4">
            <p className="editorial-label">{todayNote.title}</p>
            <p className="mt-2 font-display text-xl italic leading-relaxed text-ink">{todayNote.body}</p>
          </div>
        </div>
        {polaroidSticker && (
          <motion.button
            type="button"
            whileHover={{ y: -3 }}
            whileTap={tap}
            onClick={() => {
              play('click')
              if (polaroidMoment) onJumpToMoment?.(polaroidMoment.date)
            }}
            className="polaroid-card"
            aria-label={`Polaroid of the day: ${polaroidSticker.label}. Jump to this moment.`}
          >
            <span className="polaroid-frame">
              <img
                src={`${import.meta.env.BASE_URL}${polaroidSrc}`}
                alt={polaroidMoment?.imageAlt || polaroidSticker.label}
                loading="lazy"
              />
            </span>
            <span className="polaroid-caption">{polaroidSticker.label}</span>
            <span className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-muted">{polaroidMoment?.date || ''}</span>
              <span className="editorial-label">Polaroid of the day</span>
            </span>
          </motion.button>
        )}
      </motion.section>

      <OnThisDay moments={content.history || []} onJump={onJumpToMoment} />

      <motion.button
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={finaleReady ? { y: -4 } : {}}
        whileTap={tap}
        onClick={() => {
          if (!finaleReady) {
            play('error')
            setLockHint(true)
            setTimeout(() => setLockHint(false), 2200)
            return
          }
          play('unlock')
          onOpenFinale()
        }}
        className={`relative mt-10 grid w-full overflow-hidden rounded-2xl border p-6 text-left transition-colors sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-6 sm:p-8 ${
          finaleReady ? 'border-wine/25 bg-[#f6e9ed]' : 'surface'
        }`}
      >
        <span className={`grid h-12 w-12 place-items-center rounded-xl ${finaleReady ? 'bg-wine text-white' : 'bg-lavender text-muted'}`}>
          {finaleReady ? <MailOpen size={23} /> : <KeyRound size={23} />}
        </span>
        <span className="mt-5 block sm:mt-0">
          <span className="editorial-label">Featured letter</span>
          <span className="mt-1 block font-display text-3xl text-ink">The Love Letter</span>
          <span className="mt-1 block text-sm text-muted">
            {finaleReady
              ? content.finale.awaiting
                ? 'The box is open while the next letter is being written.'
                : 'Your new letter is ready.'
              : `Complete today’s five games to unlock it. ${doneCount} of ${DAILY_GAME_COUNT} complete.`}
          </span>
        </span>
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-wine sm:mt-0">
          {finaleReady ? 'Open letter' : 'Keep playing'}
          <span aria-hidden="true">→</span>
        </span>
      </motion.button>

      <section className="mt-8" aria-labelledby="required-games-title">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="editorial-label">Daily collection</p>
            <h2 id="required-games-title" className="mt-1 font-display text-3xl text-ink sm:text-4xl">
              Today’s five
            </h2>
          </div>
          <p className="text-sm text-muted">A fresh selection, renewed every day.</p>
        </div>
        <GameGrid
          games={requiredGames}
          completed={completed}
          required
          onOpenGame={onOpenGame}
          play={play}
        />
      </section>

      <section className="mt-10" aria-labelledby="other-games-title">
        <motion.button
          whileTap={tap}
          onClick={() => {
            play('click')
            setOtherGamesOpen((open) => !open)
          }}
          className="surface flex w-full items-center justify-between rounded-xl px-5 py-4 text-left sm:px-6"
          aria-expanded={otherGamesOpen}
          aria-controls="other-games-panel"
        >
          <span>
            <span id="other-games-title" className="block font-display text-xl text-ink">
              The full collection
            </span>
            <span className="mt-0.5 block text-sm text-muted">
              {otherGames.length} more games to revisit anytime
            </span>
          </span>
          <motion.span
            animate={{ rotate: otherGamesOpen ? 180 : 0 }}
            transition={gentle}
            className="ml-4 grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-[#e4dde0] bg-white text-wine"
            aria-hidden="true"
          >
            <ChevronDown size={18} />
          </motion.span>
        </motion.button>

        <AnimatePresence initial={false}>
          {otherGamesOpen && (
            <motion.div
              id="other-games-panel"
              key="other-games"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={gentle}
              className="overflow-hidden"
            >
              <div className="pt-5">
                <GameGrid
                  games={otherGames}
                  completed={completed}
                  onOpenGame={onOpenGame}
                  play={play}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <section className="mt-14 border-t border-[#e4dde0] pt-10" aria-labelledby="couple-games-title">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="editorial-label">Made for two</p>
            <h2 id="couple-games-title" className="mt-1 font-display text-3xl text-ink sm:text-4xl">
              Couple Games
            </h2>
          </div>
          <p className="text-sm text-muted">Play together, with optional bot guests.</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {COUPLE_GAMES.map((game, index) => {
            const Icon = game.icon
            return (
              <motion.button
                key={game.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ delay: index * 0.06 }}
                whileHover={{ y: -3 }}
                whileTap={tap}
                onClick={() => {
                  play('click')
                  onOpenGame(game.id)
                }}
                className="surface group relative min-h-40 w-full rounded-xl p-5 text-left transition-colors hover:border-wine/35"
              >
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#e4eee8] text-sage transition-colors group-hover:bg-sage group-hover:text-white">
                  <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <h3 className="mt-6 font-display text-2xl leading-tight text-ink">{game.title}</h3>
                <p className="mt-1 text-sm text-muted">{game.desc}</p>
                <span className="absolute right-4 top-4 text-[11px] font-bold uppercase text-muted" style={{ letterSpacing: '0.08em' }}>
                  {game.players}
                </span>
              </motion.button>
            )
          })}
        </div>
      </section>

      <Suspense
        fallback={
          <div className="surface mt-14 grid h-[440px] place-items-center rounded-xl sm:h-[520px]" aria-hidden="true">
            <p className="editorial-label">Unfolding the map…</p>
          </div>
        }
      >
        <RealMap
          places={content.places || []}
          moments={content.history || []}
          onJump={onJumpToMoment}
        />
      </Suspense>

      <AnimatePresence>
        {lockHint && (
          <motion.div
            key="lockhint"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="glass fixed bottom-16 left-1/2 z-40 -translate-x-1/2 rounded-full px-5 py-2.5 text-sm font-semibold text-[#6b4560] shadow-soft"
          >
            Finish today’s 5 required games to unlock the letter 💗
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
