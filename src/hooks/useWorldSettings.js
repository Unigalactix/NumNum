import { useEffect, useState } from 'react'

const STORAGE_KEY = 'numnum-world'
const DEFAULTS = { theme: 'system', sky: 'cloudy', companion: 'goldie', animate: true }
const SKY_MOODS = ['sunny', 'cloudy', 'rainy', 'winter', 'auto']

// The automatic sky follows the clock: morning blush, bright day,
// dusk wine, then a starry night.
export function skyPhaseFor(date) {
  const hour = date.getHours()
  if (hour >= 5 && hour < 9) return 'dawn'
  if (hour >= 9 && hour < 17) return 'day'
  if (hour >= 17 && hour < 21) return 'dusk'
  return 'night'
}

function loadSettings() {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    if (!value) return { settings: DEFAULTS, error: '' }
    const saved = JSON.parse(value)
    if (
      !saved || !['system', 'light', 'dark'].includes(saved.theme) ||
      !SKY_MOODS.includes(saved.sky) ||
      !['goldie', 'cartoon', 'none'].includes(saved.companion) ||
      typeof saved.animate !== 'boolean'
    ) {
      throw new Error('Unrecognized saved world settings')
    }
    return { settings: saved, error: '' }
  } catch (error) {
    console.error('Could not restore world settings:', error)
    return { settings: DEFAULTS, error: 'Your saved appearance could not be loaded. Using device settings for now.' }
  }
}

export function useWorldSettings() {
  const [initial] = useState(loadSettings)
  const [settings, setSettings] = useState(initial.settings)
  const [error, setError] = useState(initial.error)
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  const theme = settings.theme === 'system' ? (systemDark ? 'dark' : 'light') : settings.theme
  const [phase, setPhase] = useState(() => skyPhaseFor(new Date()))

  useEffect(() => {
    if (settings.sky !== 'auto') return undefined
    const update = () => setPhase(skyPhaseFor(new Date()))
    update()
    const timer = setInterval(update, 60000)
    return () => clearInterval(timer)
  }, [settings.sky])

  const sky = settings.sky === 'auto' ? phase : settings.sky

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const update = () => setSystemDark(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.dataset.sky = sky
    document.documentElement.dataset.skyMood = settings.sky
    document.documentElement.dataset.ambientMotion = settings.animate ? 'on' : 'off'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#141923' : '#f8f6f4')
  }, [theme, sky, settings.sky, settings.animate])

  function updateSettings(patch) {
    const next = { ...settings, ...patch }
    setSettings(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setError('')
    } catch (error) {
      console.error('Could not save world settings:', error)
      setError('This browser could not save your appearance. Changes will last until you leave this page.')
    }
  }

  return { settings, theme, updateSettings, error }
}
