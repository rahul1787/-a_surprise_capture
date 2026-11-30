// ─────────────────────────────────────────────────────────────────────────────
// PHOTO CENTRE — each gallery section has its OWN photo list.
// 1. Put image files inside public/images/
// 2. Add paths to the matching section in birthdayConfig.js:
//    Polaroid Wall -> photos.polaroidWall
//    Photo Universe -> photos.photoUniverse
//    Circle Trail -> photos.circleTrail
// 3. Example: { src: '/images/photo1.jpg', caption: 'Good Times ✨' }
// Each section repeats only its own photos to fill its layout.
// ─────────────────────────────────────────────────────────────────────────────
import { config } from './birthdayConfig'

export const placeholderPhotos = [
  { scene: 'dusk', caption: 'Good Times ✨' },
  { scene: 'library', caption: 'Full of Fun 😎' },
  { scene: 'blossom', caption: 'Keep Shining 💫' },
  { scene: 'sunset', caption: 'Sunshine Vibes ☀️' },
  { scene: 'garden', caption: 'Birthday Star ⭐' },
  { scene: 'meadow', caption: 'Best Memories 🤍' },
  { scene: 'lanterns', caption: 'Always Smiling' },
  { scene: 'night', caption: 'Little Moments ✨' },
  { scene: 'rose', caption: 'One of a Kind' },
  { scene: 'hills', caption: 'Stay Awesome!' },
]

export const hasRealPhotos = () =>
  ['polaroidWall', 'photoUniverse', 'circleTrail']
    .some(section => Array.isArray(config.photos?.[section]) && config.photos[section].some(p => p?.src))

/** Return exactly count photos from one section, repeating only that section's list. */
export function getPhotos(section, count) {
  const supplied = Array.isArray(config.photos?.[section])
    ? config.photos[section].filter(p => p && p.src)
    : []
  const base = supplied.length ? supplied : placeholderPhotos
  return Array.from({ length: count }, (_, i) => ({ ...base[i % base.length], id: `${section}-${i}` }))
}
