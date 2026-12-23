# FitFlow app (React + Vite)

The FitFlow interface. See the [main README](../README.md) for the full picture.

```bash
npm install      # first time only
npm run dev      # start at http://localhost:5173
npm run lint     # check the code for mistakes
npm run build    # make the final optimised version in dist/
```

- `src/pages/` – the main screens
- `src/components/` – reusable pieces
- `src/lib/` – logic: saving, cloud sync, AI calls, calculations
- `src/data/` – built-in workouts, exercises, foods and recipes
- `public/` – icons, app manifest and the offline service worker

Requests to `/api` are forwarded to the FitFlow server on port 8000 while
developing (see `vite.config.js`).
