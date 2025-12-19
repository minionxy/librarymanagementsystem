## Repo snapshot

- Language: Node.js (CommonJS requires).
- Entry point(s): `app.js` exists; `package.json` `main` is `index.js` (not present) — run with `node app.js` unless a start script is added.
- Key dependencies: `express`, `mongoose`, `dotenv`, `cors` (see `package.json`).

## Big-picture architecture & why

- This is a small Express-based backend that exposes HTTP endpoints (see `app.js` — a `GET /` route). Mongoose is installed, so the app is intended to connect to MongoDB, but there is no `mongoose.connect(...)` visible in the repository. That indicates either the connection is added at runtime, in a different file, or missing (so be careful when modifying connection logic).
- `dotenv` is installed — env-driven configuration is expected (look for `.env` in repo; if missing, create one for local dev).

## How to run (developer workflows)

- No `start` script exists in `package.json`. To run locally:

  - Windows PowerShell: `node app.js`

- If you add a `start` script in `package.json`, follow existing naming: set `main` to match or update `main` to `app.js`.
- Expect to provide env vars (e.g. `PORT`, `MONGO_URI`) via `.env` and load them with `dotenv`. Example local workflow:

  - Create `.env` with: `PORT=3000` and `MONGO_URI=mongodb://localhost:27017/<db>`
  - Run: `node app.js`

## Patterns & project-specific conventions

- CommonJS modules (require) are used rather than ES modules. Stick to `require()`/`module.exports` unless you update `package.json` to allow ESM.
- Minimal structure: the project currently keeps most server code in `app.js`. When adding features, prefer creating small modules under `routes/`, `models/`, and `config/`:
  - `models/` for Mongoose schemas (use `module.exports = mongoose.model(...)`).
  - `routes/` for Express routers mounted on `app.use('/resource', router)`.
  - `config/` or `lib/` for connection code — keep `mongoose.connect(...)` in one place and import it from `app.js`.

## Integration points & external dependencies

- MongoDB: `mongoose` is installed — look for or create a centralized mongo connection (call `Mongoose.connect(process.env.MONGO_URI, options)` early during startup).
- Environment config: `dotenv` is present — call `require('dotenv').config()` at top of `app.js` (or in `config/` loader).
- Cross-component communication: currently minimal (single Express app). When adding APIs, use JSON request/response, enable `Cors` as already required.

## Files to inspect / edit for common tasks

- `app.js` — application bootstrap, routes mounting, server listen. Example lines:
  - `const Express = require('express')`
  - `app.get('/', (req, res) => { res.send('hello') })`
  - `app.listen(3000, ...` (hard-coded port)

- `package.json` — currently has only a `test` script; consider adding `start` and `dev` scripts:
  ```json
  "scripts": {
    "start": "node app.js",
    "dev": "nodemon app.js",
    "test": "echo \"Error: no test specified\" && exit 1"
  }
  ```

## Recommendations for AI agents (explicit, actionable)

1. Do not assume a working DB connection: before adding DB-dependent endpoints, search for `mongoose.connect` or add a new `config/db.js` that exposes a connect function and call it from `app.js`.
2. Preserve CommonJS style. If you must convert to ESM, update `package.json` and all requires in one PR and run tests (none exist) — call out this as a large change.
3. When modifying `app.listen(...)`, prefer using a `PORT` env var with fallback: `const port = process.env.PORT || 3000; app.listen(port, ...)`.
4. Add a `start` script to `package.json` rather than changing how maintainers run the app locally.
5. Keep middleware order: load `dotenv` first, then `cors`, `express.json()` (if added), then routes, then error handlers, then `app.listen`.

## Quick examples (pull these into PRs where relevant)

- Use env-safe listen:
  ```js
  require('dotenv').config();
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`listening ${port}`));
  ```

- Centralized mongoose connect (example file `config/db.js`):
  ```js
  const mongoose = require('mongoose');
  module.exports = (uri) => mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
  ```

## Known gaps discovered (so agents avoid making unsafe edits)

- `package.json` `main` points to `index.js` but the repo contains `app.js`. Do not rename files without updating `package.json`.
- No start/dev scripts or tests present. Keep changes minimal and add scripts in a separate commit.

## When to ask the developer

- If you need the intended MongoDB connection string or deploy-time environment values.
- If you plan to switch module systems (CommonJS → ESM) or restructure the app root (split `app.js`).

---

If anything in this guidance is unclear or you'd like the doc to include more examples (routing skeletons, model examples, or a recommended `package.json`), tell me which parts to expand and I will iterate.
