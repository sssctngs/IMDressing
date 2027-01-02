# IMDressing

Event photo booth: visitors take a photo, dress up as a pirate or a bird, choose a floor and send their character to the big screen.

Live site: https://sssctngs.github.io/IMDressing/

## Pages
- `index.html` + `script.js` + `send.js` — camera page: take a photo, pick pirate/bird, Send, choose First floor, Ground floor or Cancel (birds always go to the First floor).
- `DressAni.html` — big screen: live Firestore listener, First floor (pirate ship, pirates and birds) and Ground floor (dark brown placeholder, pirates only). Down/Up triangles switch floors with a black fade.
- `DressUS.html` — About Us page.

## How it works
- Static HTML/CSS/JS only (no build step). Firebase modular SDK 10.12.2 from the gstatic CDN. The camera API needs HTTPS or localhost.
- Firestore project `imdress-openhouse` (config in `firebase-config.js`). Each character is one document in `characters`:
  - pirate: `face`, `type: "pirate"`, `clothes` (shirt), `leggings` (pants), `shoes` (leg), each `"PB1"|"PB2"|"PG1"|"PG2"`, `floor: "first"|"ground"`, `createdAt` (old `"1"|"2"` documents still display)
  - bird: `face`, `type: "bird"`, `color: "orange"|"blue"`, `floor: "first"`, `createdAt`
- `face` is a small WebP/PNG data URL (`data:image/...`) centered on the head; faces and clothing images are not stored in Firebase Storage.
- Security rules: public read/create with field and face-size validation, no update/delete. Current rules are `firestore.rules`; earlier versions are in `Backup/firestore/`.

## Editing content
- Clothes: add PNGs to `Shirt/`, `Pants/`, `Leg/` and list them in `Clothes` in `script.js`, P_B presets before P_G.
- Birds: replace `Bird/Bird.png` (orange) and `Bird/Bird 2.png` (blue), 579x630 transparent PNG.
- Admin delete: Firebase console (Firestore `characters`), or `npx firebase-tools firestore:delete "characters/<id>" --project imdress-openhouse --non-interactive --force`.

## Deploy
Push to `main` on `sssctngs/IMDressing`; GitHub Pages workflow `.github/workflows/static.yml` publishes the site.

`Backup/` keeps local snapshots only (old versions, screenshots, rules) and is not published.
