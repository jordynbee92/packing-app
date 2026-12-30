# Packing

A small packing checklist, grouped by bag. Choose Flying or Driving to show only what that trip needs, and clear every tick at once for the next trip. It installs to a phone's home screen and works offline.

- `index.html`: the whole interface.
- `store.js`: saves on this device (localStorage). To sync between devices, replace it with a file that offers the same `doc` and `collection` calls. `index.html` doesn't need to change.
- `seed.json`: the list a new device starts with. After that the device keeps its own copy.
- `sw.js`: keeps a copy for offline use. Add new files to its list and raise the number in `CACHE`.
- `icons/icon.svg`: source of the PNG icons.

There is no build step. GitHub Pages serves the `main` branch at https://jordynbee92.github.io/packing-app/, so a push to `main` updates the live app. This repo is public, including `seed.json`.

Test: `npm install --no-save playwright && npx playwright install chromium && node test/app.test.js`

The first version, a Claude artifact, is the first commit on `main`.
