import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { content, stickerCollection, stickerPages } from '../src/content.js'

const assetExists = (file) => existsSync(new URL(`../public/${file}`, import.meta.url))

test('October memories stay chronological and include both festival photos', () => {
  const october = content.history.filter((moment) => moment.date.startsWith('October'))
  assert.deepEqual(october.map((moment) => moment.date), [
    'October 1st, 2026',
    'October 3rd, 2026',
    'October 5th, 2026',
    'October 17th, 2026',
    'October 24th, 2026',
    'October 25th, 2026',
    'October 30th, 2026',
    'October 31st, 2026',
  ])
  assert.equal(october[3].images.length, 2)
  for (const moment of content.history) {
    for (const photo of moment.images || (moment.image ? [moment] : [])) {
      assert.ok(assetExists(photo.image), `Missing history photo: ${photo.image}`)
      assert.ok(photo.imageAlt)
    }
  }
})

test('every source photo has an individual sticker and notification card', () => {
  const sources = readdirSync(fileURLToPath(new URL('../public/assets/', import.meta.url)))
    .filter((name) => /\.(jpe?g|png|webp)$/i.test(name))
  const photoStickers = stickerCollection.filter((sticker) => sticker.id.startsWith('photo-'))
  assert.equal(photoStickers.length, sources.length)
  for (const source of sources) {
    const name = source.replace(/\.[^.]+$/, '')
    assert.ok(photoStickers.some((sticker) => sticker.id === `photo-${name}`))
  }
  assert.equal(new Set(stickerCollection.map((sticker) => sticker.id)).size, stickerCollection.length)
  assert.equal(stickerPages.filter((page) => page.key.startsWith('sheet')).length, 12)
  for (const sticker of stickerCollection) {
    assert.ok(assetExists(sticker.file), `Missing sticker: ${sticker.file}`)
    assert.ok(assetExists(sticker.notificationFile), `Missing notification card: ${sticker.notificationFile}`)
  }
})

test('the current letter is archived first in past letters and the love letter stays open', () => {
  assert.equal(content.finale.awaiting, true)
  const current = content.previousLetters[0]
  assert.ok(current.image)
  assert.ok(assetExists(current.image))
  assert.ok(current.imageAlt)
  assert.ok(current.preview)
  assert.match(current.date, /October 21, 2026.*11:47 AM.*added/)
  assert.equal(content.previousLetters.length, 4)
  // The same last letter is kept again as the fourth entry.
  assert.equal(content.previousLetters[3].image, current.image)
  assert.equal(content.previousLetters[3].date, current.date)
  for (const letter of content.previousLetters.slice(1, 3)) {
    assert.ok(letter.body.length > 0)
    assert.ok(letter.signoff.length > 0)
  }
})
