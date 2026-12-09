# Valliant Works

A portfolio by Vallian Tito Aprilio, designed with the Kinetic Design approach: expressive editorial typography, tactile artwork, clear project stories, and purposeful motion.

The original basket, project screenshots, locally hosted Space Grotesk, and Atlas 3D model form the visual foundation. White, ink, and orange establish the page rhythm, with occasional Georgia italic emphasis. The homepage leads from the interactive basket to the creative practice, four selected projects, motion work, and contact.

## Run locally

Serve the repository root:

```bash
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000). The site uses HTML, CSS, and JavaScript with no build step or package installation.

## Structure

- `index.html`: homepage, basket navigation, and selected work.
- `studycase/`: project index and the four complete case studies.
- `about/` and `contact/`: biography, credentials, and contact destinations.
- `styles.css`: shared design tokens, responsive layouts, and original basket geometry.
- `basket.js`: basket states, stable link targets, and responsive sizing.
- `kinetic.js`: optional contextual cursor, reveals, bounded collage movement, and scroll-linked wordmark.
- `script.js`: short route transition with native link and history behavior.
- `studycase/atlas/`: existing interactive model, keyboard controls, and fallback.

## Interaction and accessibility

The four corner links remain visible across pages. Project rows have one clear destination and equivalent hover/focus feedback. Optional collage movement supports arrow keys, Shift for larger steps, Enter to reset an object, and a Reset arrangement button. It is disabled on narrow screens, coarse pointers, and reduced motion.

Meaningful text and ordinary navigation remain available without JavaScript. Basket objects have an authored static arrangement; scripts enhance their state and fit. Reveals never leave content hidden, the native cursor remains available, and motion respects `prefers-reduced-motion`.

## Checks

Use Node.js 24 or newer for the dependency-free behavior tests:

```bash
node --test tests/kinetic.test.mjs
node --check kinetic.js
node --check basket.js
node --check script.js
```

After layout edits, check the homepage, Work, About, Contact, and all project pages at desktop and narrow widths. Exercise basket links, keyboard movement/reset, contact links, and the Atlas model controls. Keep project status and outcomes grounded in the existing work.

## Deployment

Production deploys automatically from `main` through the existing Vercel project to [Valliant Works](https://www.valliant.works/). The redirects in `vercel.json` preserve earlier project URLs. Check the Vercel commit status after pushing; revert the relevant commit to restore an earlier version if needed.
