<p align="center">
<img src="frontend/public/favicon.ico" alt="BrawlGPT" width="100" />
</p>

<h1 align="center">BrawlGPT</h1>

<p align="center">
Asistente de drafts para Brawl Stars competitivo con recomendaciones generadas por IA.
</p>

<p align="center">
  <a href="https://brawl-gpt.vercel.app/"><img src="https://img.shields.io/badge/Abrir%20app-FBCD29?style=for-the-badge" alt="Abrir app"></a>
  &nbsp;
  <a href="https://brawlgpt-backend-762078704585.europe-west1.run.app/docs"><img src="https://img.shields.io/badge/API%20docs-00A779?style=for-the-badge" alt="API docs"></a>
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

## Qué es

BrawlGPT analiza el estado de un draft de Brawl Stars (mapa, baneos, picks por equipo) y devuelve, en cada una de las 4 fases del draft, las mejores combinaciones de brawlers con una explicación en español e inglés.

Está formado por dos piezas independientes:

- **Frontend** — SPA en React + TypeScript con drag & drop, i18n (es/en), tema claro/oscuro y diseño inspirado en la estética del juego.
- **API** — Servicio en FastAPI que construye el payload por fase y lo envía a **GPT-6 Luna** (OpenAI) con Structured Outputs (un esquema JSON estricto) que garantiza respuestas JSON validadas.

## Demo

<table>
  <tr>
    <td><img src="docs/demos/Demo1.png" alt="Landing" /></td>
    <td><img src="docs/demos/Demo2.png" alt="Draft en progreso" /></td>
  </tr>
  <tr>
    <td><img src="docs/demos/Demo3.png" alt="Recomendaciones IA" /></td>
    <td><img src="docs/demos/Demo4.png" alt="Selección de brawlers" /></td>
  </tr>
</table>

## Cómo funciona

```
Frontend (React)
   │  POST /draft { selected_map, banned_brawlers, picks }
   ▼
API (FastAPI)
   │  Deduce la fase y los equipos a partir de los picks
   │  Construye el prompt con los ficheros YAML
   │  Pregunta a GPT, que solo puede responder brawlers disponibles
   ▼
{ suggestions: [ { brawlers, probability, en, es } ] }
```

Cada fase se envía a GPT de forma autocontenida: solo recibe lo accionable (mapa, brawlers disponibles, counters relevantes y picks ya realizados).

## Estructura

```
brawlgpt/
├── frontend/   React + Vite + TypeScript + Tailwind
└── backend/    FastAPI + Pydantic v2 + OpenAI GPT
```

### Prompts y datos del juego

Todo lo que lee GPT está en ficheros YAML dentro de `backend/data/`, para poder revisarlo y editarlo sin tocar código:

| Fichero | Contenido |
| --- | --- |
| `prompts.yaml` | Las instrucciones: una introducción común, un prompt por fase y las reglas de salida |
| `meta/<versión>/brawlers.yaml` | Categorías, y tier y counters de cada brawler |
| `meta/<versión>/maps.yaml` | Picks recomendados y estrategia de cada mapa |

Para leer el prompt exacto de cualquier draft (y enviarlo, si quieres), ejecuta `python -m scripts.main_console` desde `backend/`.

Para desbloquear un mapa, añádelo a `maps.yaml` y pon su `status` a `ready` en `frontend/src/lib/maps.ts`. Los tests comprueban que ambos lados coinciden.

## Stack

| Capa     | Tecnologías                                              |
| -------- | -------------------------------------------------------- |
| Frontend | React 19, TypeScript, Vite, Tailwind, shadcn/ui, Motion, i18next |
| API      | Python 3.11, FastAPI, Pydantic v2, openai (GPT-6 Luna)   |
| Deploy   | Vercel (frontend) + Google Cloud Run (API en contenedor) |

## Desarrollo

Copia `.env.example` como `.env` en `backend/` y `frontend/`, rellena la clave de OpenAI y arranca los dos:

```bash
uvicorn main:app --reload   # desde backend/, http://localhost:8000
pnpm dev                    # desde frontend/, http://localhost:8080
```

La clave de OpenAI solo está en el backend. Para proteger su saldo, la API acepta al día 50 recomendaciones por IP y 500 en total (`DAILY_LIMIT_PER_IP` y `DAILY_LIMIT`).

Las mismas comprobaciones que ejecuta el CI:

```bash
# Backend (desde backend/, con el entorno virtual activado)
pip install -r requirements-dev.txt
pytest
ruff format --check .
ruff check .
pyright

# Frontend (desde frontend/)
pnpm install
pnpm test
pnpm format:check
pnpm typecheck
pnpm lint
pnpm build
```

GitHub Actions las lanza en cada pull request y en cada push a `main` (ver `.github/workflows/`).

---

## Ejemplo de llamada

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
  <sub>Desarrollado por <strong>Víctor Díez</strong> · Proyecto no afiliado a Supercell. Brawl Stars y sus activos pertenecen a Supercell — ver <a href="https://supercell.com/en/fan-content-policy/">Fan Content Policy</a>.</sub>
</div>
