<p align="center">
<img src="frontend/public/favicon.ico" alt="BrawlGPT" width="100" />
</p>

<h1 align="center">BrawlGPT</h1>

<p align="center">
Competitive Brawl Stars drafting assistant powered by OpenAI GPT.
</p>

<p align="center">
  <a href="https://brawl-gpt.vercel.app/"><img src="https://img.shields.io/badge/Open%20App-FBCD29?style=for-the-badge" alt="Open App"></a>
  &nbsp;
  <a href="https://brawlgpt-backend-762078704585.europe-west1.run.app/docs"><img src="https://img.shields.io/badge/API%20Docs-00A779?style=for-the-badge" alt="API Docs"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind-3-38bdf8?logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/FastAPI-Python-009688?logo=fastapi&logoColor=white" />
  <img src="https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/OpenAI-GPT--6%20Luna-412991" />
</p>

---

## Overview

BrawlGPT analyzes the current state of a competitive Brawl Stars draft (map, bans and team picks) and generates recommendations for each draft phase.

The application consists of two independent components:

- **Frontend** — React + TypeScript single-page application featuring drag-and-drop interactions, internationalization (English and Spanish), light/dark themes, and a game-inspired interface.
- **API** — FastAPI service that builds phase-specific prompts and communicates with OpenAI's GPT-6 Luna using Structured Outputs (a strict JSON schema) to guarantee validated and structured JSON responses.

---

## Key Features

- Real-time draft recommendations for all draft phases.
- Structured GPT outputs validated through Pydantic schemas.
- Explanations available in both English and Spanish.
- Interactive React frontend with drag-and-drop support.
- FastAPI backend designed around a simple JSON API.

---

## Demo

<table>
  <tr>
    <td><img src="docs/demos/Demo1.png" alt="Landing Page" /></td>
    <td><img src="docs/demos/Demo2.png" alt="Draft Progress" /></td>
  </tr>
  <tr>
    <td><img src="docs/demos/Demo3.png" alt="AI Recommendations" /></td>
    <td><img src="docs/demos/Demo4.png" alt="Brawler Selection" /></td>
  </tr>
</table>

---

## How It Works

```text
Frontend (React)
   │  POST /draft { selected_map, banned_brawlers, picks }
   ▼
API (FastAPI)
   │  Work out the phase and the teams from the picks
   │  Build the prompt from the YAML files
   │  Ask GPT, which can only answer with available brawlers
   ▼
Structured JSON response
```

Each draft phase is processed independently. GPT only receives the information required to make recommendations, including the selected map, available brawlers, relevant counters, and current picks.

---

## Project Structure

```text
brawlgpt/
├── frontend/   React + Vite + TypeScript + Tailwind
└── backend/    FastAPI + Pydantic v2 + OpenAI GPT
```

### Prompts and game data

Everything GPT reads lives in YAML files under `backend/data/`, so it can be reviewed and edited without touching the code:

| File | Content |
|---------|---------|
| `prompts.yaml` | The instructions: a common intro, one prompt per draft phase and the output rules |
| `meta/<version>/brawlers.yaml` | Categories, and the tier and counters of each brawler |
| `meta/<version>/maps.yaml` | Recommended picks and strategy of each map |

To read the exact prompt of any draft (and optionally send it), run `python -m scripts.main_console` from `backend/`.

To unlock a map, add it to `maps.yaml` and set its `status` to `ready` in `frontend/src/lib/maps.ts`. The tests check that both sides match.

---

## Tech Stack

| Layer | Technologies |
|---------|---------|
| Frontend | React 19, TypeScript, Vite, Tailwind, shadcn/ui, Motion, i18next |
| Backend | Python 3.11, FastAPI, Pydantic v2, OpenAI GPT |
| Deployment | Vercel (frontend) + Google Cloud Run (containerized API) |

---

## Development

Copy `.env.example` to `.env` in `backend/` and `frontend/`, fill in the OpenAI key and start both:

```bash
uvicorn main:app --reload   # from backend/, http://localhost:8000
pnpm dev                    # from frontend/, http://localhost:8080
```

The OpenAI key only lives in the backend. To protect its balance, the API accepts 50 recommendations per IP and 500 in total per day (`DAILY_LIMIT_PER_IP` and `DAILY_LIMIT`).

Run the same checks as CI:

```bash
# Backend (from backend/, inside a virtualenv)
pip install -r requirements-dev.txt
pytest
ruff format --check .
ruff check .
pyright

# Frontend (from frontend/)
pnpm install
pnpm test
pnpm format:check
pnpm typecheck
pnpm lint
pnpm build
```

GitHub Actions runs them on every pull request and on pushes to `main` (see `.github/workflows/`).

---

## API Example

```http
POST /draft
{
  "selected_map": "Hard Rock Mine",
  "banned_brawlers": ["Spike", "Crow", "Rico"],
  "picks": ["Brock"]
}
```

```json
{
  "suggestions": [
    {
      "brawlers": ["Maisie", "Stu"],
      "probability": 75,
      "en": "Stu's mobility fits the lanes and Maisie keeps constant pressure.",
      "es": "La movilidad de Stu encaja con el mapa y Maisie aporta presión constante."
    }
  ]
}
```

---

<div align="center">
  <sub>
    Developed by <strong>Víctor Díez</strong>. This project is not affiliated with Supercell. Brawl Stars and related assets are property of Supercell.
  </sub>
</div>
