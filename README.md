# Packing

A small packing checklist, grouped by bag. Choose Flying or Driving to show only what that trip needs, and clear every tick at once for the next trip.

- `index.html` is the whole app. It runs as a Claude artifact and saves through the artifact's `db` capability, so opening the file on its own shows no list.
- `seed.json` is the starting list. The live list is in the artifact's database and can differ from it.
- `test/app.test.js` runs the app against a stand-in database: `npm install --no-save playwright && npx playwright install chromium && node test/app.test.js`

Saved data: `bags/<id>` `{name, order}`, `items/<id>` `{name, bag, order, when: any|fly|drive}`, `trip/current` `{mode: fly|drive, packed: {itemId: true}}`.
