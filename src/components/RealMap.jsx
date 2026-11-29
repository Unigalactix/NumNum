import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, MapPin } from 'lucide-react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { gentle } from '../lib/motion'

// The real map (Leaflet + OpenStreetMap tiles) — pins sit at each place's
// real coordinates in content.places (lat/lng), numbered in the order the
// moments were lived, joined by a dotted route. Tapping a pin (or a chip)
// selects it; the card below — or the popup's button — jumps to the moment.
export default function RealMap({ places, moments, onJump }) {
  const reduceMotion = useReducedMotion()
  const [selectedName, setSelectedName] = useState('Snoqualmie Falls')
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markersRef = useRef(new Map())
  const onJumpRef = useRef(onJump)
  onJumpRef.current = onJump
  const setSelectedRef = useRef(setSelectedName)
  setSelectedRef.current = setSelectedName

  const momentByDate = useMemo(() => {
    const map = new Map()
    moments.forEach((moment, index) => map.set(moment.date, { moment, index }))
    return map
  }, [moments])

  const ordered = useMemo(() => {
    return [...places]
      .filter((place) => typeof place.lat === 'number' && momentByDate.has(place.date))
      .sort((a, b) => momentByDate.get(a.date).index - momentByDate.get(b.date).index)
  }, [places, momentByDate])

  const localPlaces = useMemo(() => ordered.filter((place) => !place.far), [ordered])
  const farPlaces = useMemo(() => ordered.filter((place) => place.far), [ordered])
  const selected = places.find((place) => place.name === selectedName) || places[0]
  const selectedMoment = selected ? momentByDate.get(selected.date)?.moment : null

  useEffect(() => {
    if (!containerRef.current || mapRef.current || !ordered.length) return
    const map = L.map(containerRef.current, { scrollWheelZoom: false })
    mapRef.current = map
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map)

    // The route, in the order we lived it. Longitudes are unwrapped so the
    // Pacific hop to Tokyo draws across the ocean instead of the long way
    // around the world.
    let lastLng = null
    const routePoints = ordered.map((place) => {
      let lng = place.lng
      if (lastLng !== null) {
        while (lng < lastLng - 180) lng += 360
        while (lng > lastLng + 180) lng -= 360
      }
      lastLng = lng
      return [place.lat, lng]
    })
    L.polyline(routePoints, { color: '#8f4058', weight: 9, opacity: 0.1, lineCap: 'round' }).addTo(map)
    L.polyline(routePoints, { color: '#8f4058', weight: 3.5, opacity: 0.9, dashArray: '1 9', lineCap: 'round' }).addTo(map)

    ordered.forEach((place, index) => {
      const moment = momentByDate.get(place.date)?.moment
      const icon = L.divIcon({
        className: 'story-pin-wrap',
        html: `<span class="story-pin${place.far ? ' is-far' : ''}">${index + 1}</span>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        popupAnchor: [0, -16],
      })
      const marker = L.marker([place.lat, place.lng], { icon, title: place.name }).addTo(map)
      marker.bindPopup(
        `<div class="story-popup">
           <p class="story-popup-area">${place.area}</p>
           <p class="story-popup-name">${place.name}</p>
           ${moment ? `<p class="story-popup-meta">${moment.emoji} ${moment.title} · ${moment.date}</p>` : ''}
           <button type="button" class="story-pin-jump" data-date="${place.date}">See this moment</button>
         </div>`,
        { closeButton: false },
      )
      marker.on('click', () => setSelectedRef.current(place.name))
      markersRef.current.set(place.name, marker)
    })

    map.on('popupopen', (event) => {
      const button = event.popup.getElement()?.querySelector('.story-pin-jump')
      if (button) {
        button.addEventListener('click', () => onJumpRef.current(button.dataset.date))
      }
    })

    const local = ordered.filter((place) => !place.far)
    map.fitBounds(L.latLngBounds(local.map((place) => [place.lat, place.lng])), { padding: [36, 36], maxZoom: 12 })
    return () => {
      map.remove()
      mapRef.current = null
      markersRef.current.clear()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ordered.length])

  const flyToPlace = (place) => {
    const map = mapRef.current
    if (!map) return
    setSelectedName(place.name)
    if (reduceMotion) map.setView([place.lat, place.lng], 11)
    else map.flyTo([place.lat, place.lng], 11, { duration: 1.4 })
    map.once('moveend', () => markersRef.current.get(place.name)?.openPopup())
  }

  const showLocal = () => {
    const map = mapRef.current
    if (!map || !localPlaces.length) return
    const bounds = L.latLngBounds(localPlaces.map((place) => [place.lat, place.lng]))
    if (reduceMotion) map.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 })
    else map.flyToBounds(bounds, { padding: [36, 36], duration: 1.2 })
  }

  if (!places.length) return null

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 18, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.2 }}
      transition={reduceMotion ? { duration: 0 } : gentle}
      className="mt-14"
      aria-labelledby="story-map-title"
    >
      <h2 id="story-map-title" className="editorial-label">
        Places we’ve been
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
        The real map this time — every pin is a day I’d live again, in the order we lived it. Tap one to revisit it.
      </p>

      <div className="surface relative z-0 mt-5 overflow-hidden rounded-xl">
        <div ref={containerRef} className="h-[440px] w-full sm:h-[520px]" role="application" aria-label="Map of the places in our story" />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={showLocal} className="btn-ghost text-xs">
          <MapPin size={13} aria-hidden="true" />
          Seattle &amp; around
        </button>
        {farPlaces.map((place) => (
          <button key={place.name} type="button" onClick={() => flyToPlace(place)} className="btn-ghost text-xs">
            <MapPin size={13} aria-hidden="true" />
            {place.name} · {place.area.split('—')[0].trim()}
          </button>
        ))}
      </div>

      {selected && (
        <div className="surface mt-4 rounded-xl p-5 sm:p-6" aria-live="polite">
          <p className="editorial-label text-wine">{selected.area}</p>
          <h3 className="mt-2 font-display text-2xl leading-tight text-ink">{selected.name}</h3>
          {selectedMoment && (
            <>
              <p className="mt-1 text-sm font-semibold text-muted">
                {selectedMoment.emoji} {selectedMoment.title} · {selectedMoment.date}
              </p>
              {selectedMoment.detail && (
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{selectedMoment.detail}</p>
              )}
              <button type="button" onClick={() => onJump(selected.date)} className="btn-ghost mt-4 text-sm">
                <ArrowDown size={15} aria-hidden="true" />
                Jump to this moment
              </button>
            </>
          )}
          {selected.far && selected.name === 'USC' && (
            <p className="mt-2 text-sm leading-relaxed text-muted">
              A little far from Seattle — but it’s where your story turned toward us. 🎓
            </p>
          )}
          {selected.far && selected.name === 'Tokyo Haneda' && (
            <p className="mt-2 text-sm leading-relaxed text-muted">
              All the way across the Pacific — and I was counting the days until you came home. ✈️
            </p>
          )}
        </div>
      )}
    </motion.section>
  )
}
