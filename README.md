<div align="center">

<img src="frontend/public/logo.svg" alt="BrawlGPT" width="300" />

### Win the match in the draft

An AI assistant for Brawl Stars competitive drafts: tell it the map, the bans and the picks,<br />and it tells you which brawler to take next, and why.

<a href="https://brawl-gpt.vercel.app/"><img src="https://img.shields.io/badge/▶_Open_the_app-FBCD29?style=for-the-badge" alt="Open the app" /></a>
&nbsp;
<a href="https://brawlgpt-backend-762078704585.europe-west1.run.app/docs"><img src="https://img.shields.io/badge/API_docs-00A779?style=for-the-badge" alt="API docs" /></a>

**English** · [Español](README_ESP.md)

<img src="docs/demos/en/draft.webp" alt="The AI studies the draft, suggests five pairs and one of them is placed on the board" width="100%" />

</div>

## 🎮 What it does

You copy the draft of your match as it happens. Whenever it is your team's turn, the AI proposes **five options**, each with an estimated win rate and a short explanation. One click puts an option on the board.

<table>
  <tr>
    <td width="50%"><img src="docs/demos/en/landing.webp" alt="Landing page" /></td>
    <td width="50%"><img src="docs/demos/en/maps.webp" alt="Map selection" /></td>
  </tr>
  <tr>
    <td align="center"><sub>The landing page</sub></td>
    <td align="center"><sub><b>1.</b> Choose the map</sub></td>
  </tr>
  <tr>
    <td><img src="docs/demos/en/recommendations.webp" alt="Draft board with the AI recommendations" /></td>
    <td><img src="docs/demos/en/completed.webp" alt="Both teams once the draft is completed" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>2.</b> Add bans and picks, and ask the AI</sub></td>
    <td align="center"><sub><b>3.</b> Draft completed</sub></td>
  </tr>
</table>

Also: English and Spanish, drag and drop to swap picks, right click to ban, and an AI skull that does not take it well when you ignore its advice.

## 🧠 How it works

GPT does not rely on what it remembers about the game. The API hands it everything it may use (map, strategy, tiers and counters) and only lets it answer with brawlers that are still free.

```mermaid
sequenceDiagram
    participant W as 🖥️ Web (React)
    participant A as ⚙️ API (FastAPI)
    participant G as 🤖 GPT-6 Luna
    W->>A: Map, bans and picks in order
    Note over A: Checks the names<br/>Works out the phase and the teams<br/>Builds the prompt from YAML files
    A->>G: Prompt + strict JSON schema
    G-->>A: 5 options
    A-->>W: Brawlers, win rate and explanation
```

### The draft has 4 phases

Teams pick in the order **A · B B · A A · B**, and each phase has [its own prompt](backend/data/prompts.yaml) with its own priorities:

| Phase | Picks | What the AI looks for |
|:---:|:---:|---|
| 1 | 1st | A strong opener that is hard to counter |
| 2 | 2nd and 3rd | A pair with synergy that answers the first pick |
| 3 | 4th and 5th | A pair that counters the two enemy brawlers |
| 4 | 6th | The brawler that counters the most enemies (only the AI can place it) |

### What GPT actually reads

This is the message behind the animation above, trimmed. It follows the instructions of phase 3:

```yaml
phase: 3
picks_to_make: 2
map:
  name: Hard Rock Mine
  mode: Gem Grab
  indestructible_walls: true
  recommended_picks: Gene, Meeple, Ruffs, Janet, Ash, …
  strategy: On Hard Rock Mine in Gem Grab, the best picks are…
banned: [Kenji, Shade, Draco, Juju]
ally_picks: [Mr. P]
enemy_picks:
  - { name: Ollie, countered_by: "Poco, Buster, Leon, Crow, Shelly" }
  - { name: Penny, countered_by: "Barley, Berry, Dynamike, …, Squeak, Bo, Hank" }
available_brawlers: # 82 in total
  - { name: 8-Bit, tier: A, countered_by_enemies: Penny }
  - { name: Amber, tier: A, categories: Control }
```

And the first of the five options it answered:

```json
{
  "brawlers": ["Buster", "Squeak"],
  "probability": 63,
  "en": "Buster answers the aggressive front line, while Squeak pressures the backline and checks the turret-based defense. This pairing adds sturdy lane control around your existing pick.",
  "es": "Buster frena la presión agresiva, mientras Squeak amenaza la retaguardia y responde a la defensa basada en torretas. La pareja aporta control sólido de carriles junto a tu elección actual."
}
```

### Guardrails

- **No made-up brawlers.** The JSON schema lists the available ones, so banned or picked brawlers cannot be answered.
- **The client decides little.** It only sends map, bans and picks; the server deduces the phase and whose turn it is.
- **The key stays in the backend.** A recommendation costs about $0.0008, and the API accepts 50 per IP and 500 in total each day.

> [!NOTE]
> The win rate is the AI's estimate, not a real statistic, and the advice is only as good as the game data: it currently reflects the **March 2025** meta, with **89 brawlers** and **9 maps** (Gem Grab, Brawl Ball and Hot Zone). Brawl Hockey and Knockout maps show up locked.

## 📚 The game data

Everything GPT reads is in plain YAML, so you can review and edit it without touching the code:

| File in [`backend/data/`](backend/data) | Content |
|---|---|
| [`prompts.yaml`](backend/data/prompts.yaml) | A common intro, the rules of each phase and the output format |
| [`meta/mar2025/brawlers.yaml`](backend/data/meta/mar2025/brawlers.yaml) | Categories, plus the tier and counters of each brawler |
| [`meta/mar2025/maps.yaml`](backend/data/meta/mar2025/maps.yaml) | Recommended picks and strategy of each map |

- **See a full prompt:** run `python -m scripts.main_console` from `backend/` (with its virtualenv). Sending it to GPT is optional.
- **Unlock a map:** add it to `maps.yaml` and set its `status` to `ready` in [`maps.ts`](frontend/src/lib/maps.ts). A test checks that both match.
- **New meta:** add a folder under `meta/` and point `META_VERSION` to it.

## 🚀 Run it locally

You need Python 3.11+, Node 24, [pnpm](https://pnpm.io/), `make` and an OpenAI API key.

```bash
cp backend/.env.example backend/.env     # put your OpenAI key here
cp frontend/.env.example frontend/.env

make entorno    # install everything
make back       # API → http://localhost:8000/docs
make front      # web → http://localhost:8080   (in another terminal)
```

`make test`, `make lint` and `make format` check both parts. [GitHub Actions](.github/workflows) also checks formatting, the production build and the Docker image on every pull request.

<details>
<summary><b>Without <code>make</code></b></summary>

```bash
# from backend/
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
uvicorn main:app --reload

# from frontend/
pnpm install
pnpm dev
```

</details>

## 🗂️ Project layout

```text
BrawlGPT/
├── frontend/src/
│   ├── components/    Draft board, brawler list, AI panel and its skull
│   ├── lib/           Draft rules, API client, brawlers and maps
│   └── i18n/          English and Spanish
└── backend/
    ├── app/
    │   ├── draft.py   Turns a draft into a prompt  ← start here
    │   ├── gpt.py     Calls OpenAI with the strict schema
    │   └── limits.py  Daily limits
    ├── data/          Prompts and meta (YAML)
    └── tests/
```

| | Built with | Hosted on |
|---|---|---|
| **Frontend** | React 19 · TypeScript · Vite · Tailwind · shadcn/ui · Motion · i18next | Vercel |
| **Backend** | Python 3.11 · FastAPI · Pydantic v2 · OpenAI Structured Outputs | Google Cloud Run |

---

<div align="center">
<sub>Made by <b>Víctor Díez</b>. A free fan-made tool, not affiliated with or endorsed by Supercell. Brawl Stars and its assets belong to Supercell: see the <a href="https://supercell.com/en/fan-content-policy/">Fan Content Policy</a>.</sub>
</div>
