# Old Panteka Digital

The digital home of Old Panteka Market, Kaduna, Nigeria.

- `website/`: the live static website (HTML/CSS, no database). Open `website/index.html` to preview.
- `website-src/`: the generator. Edit `website-src/content.js`, then run `node website-src/build.js`.
- `docs/`: project documentation (architecture, research, roadmap, decisions).
- `design/`: approved design prototype (Gate 4).

## Deploy on Render
1. In Render: **New → Static Site** (or **Blueprint**, which uses `render.yaml`), then connect this repository.
2. Build command: `node website-src/build.js` · Publish directory: `website`
3. Deploy. Render gives a free `*.onrender.com` address; a custom domain can be added later.
