# Valliant Works

Pallian’s portfolio for [valliant.works](https://valliant.works). The homepage uses the original shopping basket imagery from [Pallian’s Framer project](https://framer.com/projects/Untitled--yNMpsX7tZNjxwxtlMg0N-eZaR2?node=augiA20Il). The basket, food packaging, and receipt are stored as optimized WebP files in `assets/`, alongside the Framer logo and favicon.

## Run locally

```bash
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000). No build step is required.

## Update the portfolio

Edit `defaultProjects` and `defaultProfile` in `script.js` to publish content. The basket uses project IDs to match the packages in `index.html` to the projects in `script.js`. Add a public project URL to enable its outbound link.

The footer’s **Admin** button opens the existing browser-local editor. Its default PIN is `change-this-pin`. The PIN is visible in source, and edits only affect the current browser. The editor still supports JSON backups and imports.

Serve the repository root with a static web host configured for `valliant.works`.
