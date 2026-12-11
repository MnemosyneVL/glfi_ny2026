# Late advent calendar

Fifteen 3D-printed boxes and a small static website. The box parts live in `cad/` (see `PRINTING.md`); the website lives in `web/`.

## The website

Vite + TypeScript, no framework, no backend. All progress is kept in the browser (`localStorage`) and in save codes.

### Run it locally

```sh
cd web
npm install
npm run dev        # http://localhost:5173
```

Other commands (all from `web/`):

| Command | What it does |
|---|---|
| `npm run build` | Typecheck, then build into `web/dist` |
| `npm run preview` | Serve the built site locally |
| `npm run typecheck` | TypeScript, strict |
| `npm run check` | Content validator: entry order, codes, motifs, hints, box sizes. Lists every `TODO(content)` / `TODO(personal)` as a warning |
| `npm test` | Unit tests (save codes, scoring, code entry, jigsaw cut) |
| `npm run icons` | Re-render `public/icon-192.png` and `icon-512.png` from Pip's sprite |

### Where things are

- `web/src/content/` – everything you edit: `config.ts` (points, PIN, `strictDates`), `personal.ts` (names, closing message), `pip-lines.ts`, one file per entry in `adventure/` and `days/`.
- Game Master mode: open `#/gm` (PIN in `config.ts`). It has the answer key, sandbox play, date override and the printable sheet with code slips (`#/gm/sheet`).

### Deploy to GitHub Pages

1. Push this repository to GitHub with the default branch `main`.
2. One-time setting: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`: it installs, validates, tests, builds `web/` and publishes `web/dist`.

The repository name does not matter: Vite builds with `base: './'` (all asset paths are relative) and the site uses hash routes (`#/day/11`), so it works at `https://<user>.github.io/<any-repo-name>/` and page refreshes never hit a missing path.
