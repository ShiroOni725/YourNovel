# NovelKita

A web-based novel reading and publishing platform built with React (JSX), and Express.

## Tech Stack

- **Frontend:** React 19, React Router 7, Tailwind CSS 4, Motion (animations), Lucide React (icons)
- **Backend:** Express.js + Vite middleware (serves SPA in dev, static files in prod)
- **Language:** JavaScript (ES2020 + JSX) — no TypeScript in source files
- **Build Tool:** Vite 6 (handles JSX in .js files via custom pre-transform plugin)
- **Package Manager:** npm
- **AI:** Google Gemini API (`@google/genai`) — requires `GEMINI_API_KEY` env var

## Project Structure

```
/
├── main.js               # React entry point
├── App.js                # Root app component with routing
├── index.html            # HTML template
├── index.css             # Global styles
├── types.js              # Type definitions (JS, no TypeScript)
├── server.ts             # Express + Vite dev server (entry: npm run dev)
├── vite.config.ts        # Vite configuration with JSX-in-.js support
├── context/
│   └── AuthContext.js    # Authentication context/provider
├── components/
│   ├── Navbar.js
│   ├── Footer.js
│   ├── AuthModals.js
│   ├── NovelCard.js
│   └── SettingsModal.js
├── pages/
│   ├── Landing.js, Home.js, Dashboard.js
│   ├── NovelDetail.js, NovelEdit.js
│   ├── ChapterEdit.js, Read.js
│   ├── Favorites.js, Profile.js
│   ├── SeriesList.js, SeriesDetail.js
│   ├── UniverseList.js, UniverseDetail.js
│   └── SeriesUniverseManager.js
└── lib/
    ├── storage.js        # StorageService using localStorage
    └── mockData.js       # Initial/seed data
```

## Development

```bash
npm run dev     # Starts Express + Vite dev server on port 5000
npm run build   # Builds frontend to dist/ (pure HTML/CSS/JS, no TypeScript)
```

## Key Notes

- All source files are **plain JavaScript** (.js) with JSX — zero TypeScript syntax
- Vite's custom `js-jsx-pre-transform` plugin allows JSX in .js files
- `npm run build` produces browser-ready `dist/` folder (HTML + CSS + JS)
- Server runs on port **5000** (0.0.0.0) — configured for Replit proxy
- Vite is configured with `allowedHosts: true` for Replit iframe preview
- Data persistence uses localStorage (no database)
- The `/api/download-app` endpoint serves a ZIP of the entire project
- Deployment: autoscale, build with `npm run build`, run with `node dist/server.js`
