# Sathwika's birthday surprise — cinematic luxury redesign
```
npm install
npm run dev        # develop
npm run build      # production build
```
**Personal details:** `src/config/birthdayConfig.js` (name, birthday DD/MM, music, final letter text)
**Photos:** put files in `public/images/`, then list them in `birthdayConfig.js → photos: [{ src: '/images/photo1.jpg', caption: 'Cutie 🥰' }]`.
All three gallery scenes read photos through `src/config/photos.js`. Add/remove lines freely; with no photos, painted placeholders show the final frames.

Journey: date unlock (plum night, gold dust, sparkle trail, lock-opening burst) → cake & candles → HAPPY BIRTHDAY SATHWIKA reveal → memories (intro, scrapbook wall, circular trail, photo universe) → gold gift box & letter.
Gallery code: `src/components/gallery/` (PolaroidWall, CircleTrail, PhotoUniverse, PhotoImage).
