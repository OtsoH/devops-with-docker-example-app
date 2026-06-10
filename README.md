# Reaction Timer

Built for the *DevOps with Docker* course

A tiny one-button reaction-time game. **React** frontend, **Go** backend, shipped as a
**single Docker image** (the Go server serves both the web UI and the API on one port).

## Run it (Docker)

```bash
docker run -p 8080:8080 otsoh/reaction-timer
```

Then open <http://localhost:8080> in your browser.

To change the port:

```bash
docker run -e PORT=3000 -p 3000:3000 otsoh/reaction-timer
```

> Note: the best score is kept in memory and resets when the container restarts.

## API

| Method | Path          | Description                                              |
| ------ | ------------- | -------------------------------------------------------- |
| GET    | `/api/start`  | Returns `{"delayMs": N}` — random wait before green.     |
| POST   | `/api/score`  | Body `{"reactionMs": N}` → returns `{"best": N}`.        |
| GET    | `/`           | Serves the React app.                                    |

## Build from source

```bash
git clone <this-repo>
cd reaction-timer
docker build -t reaction-timer .
docker run -p 8080:8080 reaction-timer
```

### Local development (without Docker)

```bash
# Terminal 1 — backend
cd server -> go run .

# Terminal 2 — frontend (proxies /api to :8080)
cd client -> npm install && npm run dev
```
