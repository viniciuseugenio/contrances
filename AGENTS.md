# AGENTS.md

Guidance for AI agents working in this repo.

## Code generation rule (most important)

- **Do not generate or edit code unless the user explicitly asks you to write or change code.**
- Questions, explanations, reviews, and suggestions get answers in text only. Show a snippet only if asked for one, and never write it into a file.
- When unsure whether the user wants code, ask first.

## Layout

- `backend/`: FastAPI + SQLModel, Python 3.14, managed with uv.
- `frontend/`: React 19 + Vite + TanStack Router, npm.
- `compose.yaml`: runs `web` (frontend), `api` (backend), and `db` (Postgres).

## Backend conventions

- Entrypoint: `app.main:app`.
- Put endpoints in `app/routers/<resource>.py`, logic in `app/services/`, request/response models in `app/schemas/`, tables in `app/models/`.
- Routers only parse input, call a service, and return output.
- Database access goes through `SessionDep` from `app/db.py`.
- Config comes from `app/core/config.py` (pydantic-settings). Don't read `os.environ` directly.

## Dependencies (uv)

- Add or remove packages with `uv add` / `uv remove` on the host, never inside the container.
- Commit `uv.lock`. Use `uv sync --frozen` in the Dockerfile.
- Never edit `backend/.venv` by hand, and don't let the container write to it through the bind mount (`/app/.venv` is an anonymous volume).

## Docker

- After changing dependencies, rebuild with `docker compose up --build -V api`. `-V` refreshes the anonymous volume.
- Frontend dev server must bind with `--host` (`npm run dev -- --host`) to be reachable from the host.
- Keep `node_modules` and `.venv` out of bind mounts with anonymous volumes.

## Frontend

- Install with `npm ci` (lockfile is `package-lock.json`).
- Local dev: `npm run dev`, port 3000. In Compose the web app is at `localhost:8080`.

## Working rules

- Don't commit `.env` files. Keep a `.env.example` with names and no secrets.
- Don't run `chown`, `sudo`, or `rm -rf` on project paths without confirming first.
- Verify changes by running them when possible. If you can't, say so.
