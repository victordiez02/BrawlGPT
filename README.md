<div align="center">

<img src="frontend/public/logo.svg" alt="BrawlGPT" width="300" />

### Win the match in the draft

An AI assistant for Brawl Stars competitive drafts: tell it the map, the bans and the picks,<br />and it tells you which brawler to take next, and why.

<a href="https://brawl-gpt.vercel.app/"><img src="https://img.shields.io/badge/▶_Open_the_app-FBCD29?style=for-the-badge" alt="Open the app" /></a>

**English** · [Español](README_ESP.md)

<img src="docs/demos/en/draft.webp" alt="The AI studies the draft and suggests four pairs; they are previewed on the board and one is picked" width="100%" />

</div>

## 🎮 What it does

You copy the draft of your match as it happens. At the start of each turn the slots the AI can fill light up in purple, and it proposes **four options**, each with an estimated win rate and a line explaining why. Hover one to preview it on the board, click to pick it.

<table>
  <tr>
    <td width="50%"><img src="docs/demos/en/landing.webp" alt="Landing page" /></td>
    <td width="50%"><img src="docs/demos/en/maps.webp" alt="Map selection" /></td>
  </tr>
  <tr>
    <td align="center"><sub>The landing page</sub></td>
    <td align="center"><sub><b>1.</b> Choose the mode and the map</sub></td>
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

Also: English and Spanish, works on mobile, drag and drop to swap or remove picks, right click to ban, and an AI skull that does not take it well when you ignore its advice.

## 🧠 How it works

GPT does not rely on what it remembers about the game. The API hands it everything it may use (map, strategy, tiers and counters) and only lets it answer with brawlers that are still free.

```mermaid
sequenceDiagram
    participant W as 🖥️ Web (React)
    participant A as ⚙️ API (FastAPI)
    participant G as 🤖 GPT-6 Luna
    W->>A: Map, bans and picks in order
    Note over A: Checks the names<br/>Works out the phase and the teams<br/>Calculates matchups and candidates<br/>Builds the prompt from YAML files
    A->>G: Prompt + strict JSON schema
    G-->>A: 4 options
    A-->>W: Brawlers, win rate and explanation
```

### The draft has 4 turns

Teams pick in the order **A · B B · A A · B**, and each turn (a `phase` in the code) has [its own prompt](backend/data/prompts.yaml) with its own priorities:

| Turn | Picks | What the AI looks for |
|:---:|:---:|---|
| 1 | 1st | A strong opener that is hard to counter |
| 2 | 2nd and 3rd | A pair with synergy that answers the first pick |
| 3 | 4th and 5th | A pair that counters the two enemy brawlers |
| 4 | 6th | The brawler that counters the most enemies |

### What GPT actually reads

The API does the sums before asking: who beats whom, who can still punish each pick and which brawlers are worth considering. This is the message of a third turn, trimmed. It comes after that turn's instructions:

```yaml
map:
  name: Hard Rock Mine
  mode: Gem Grab
  indestructible_walls: true
  strategy: Have at least one aggressive brawler to punish the enemy gem carrier, plus…
banned: [Kenji, Shade, Draco, Juju]
ally_picks:
  - { name: Mr. P, tier: S, categories: Control, threats: Mortis, note: Dominant with… }
enemy_picks:
  - { name: Ollie, tier: S, categories: Tank, note: Exceptional at aggressive… }
  - { name: Penny, tier: S, categories: Control }
candidates: # 17 in total
  - { name: Hank, tier: S, map_fit: top, beats: Penny, threats: "Frank, Buster, Ash, …" }
  - { name: Buster, tier: A, map_fit: good, beats: Ollie, threats: Rosa }
  - { name: Leon, tier: A, categories: Assassin, beats: Ollie, threats: Stu }
```

And the first of the four options it answered:

```json
{
  "brawlers": ["Hank", "Leon"],
  "probability": 56,
  "en": "Hank shuts down Penny, while Leon can punish Ollie and add the aggression your team needs.",
  "es": "Hank frena a Penny, mientras Leon puede castigar a Ollie y aportar la agresividad que necesita el equipo."
}
```

### Guardrails

- **No made-up brawlers.** The JSON schema only lists the candidates, so banned or picked brawlers cannot be answered.
- **The client decides little.** It only sends map, bans and picks; the server deduces the phase and whose turn it is.
- **The key stays in the backend.** A recommendation costs less than $0.001, and there are daily limits (50 per IP and 500 in total). The count lives in memory, so on Vercel it is only approximate: the real ceiling is the OpenAI balance.

> [!NOTE]
> The win rate is the AI's estimate, not a real statistic, and the advice is only as good as the game data: it reflects the meta of **late December 2026**, with **111 brawlers** and the **24 maps** of that Ranked season (Gem Grab, Brawl Ball, Knockout, Hot Zone, Heist and Bounty). Brawlers released just before that, such as Rey and Ruby, have no data yet.

## 📚 The game data

Everything GPT reads is in plain YAML, so you can review it without reading the code. The meta mixes two sources:

- **Numbers** from [BrawlZone](https://brawlzone.net), computed from real Ranked matches: counters, best brawlers on each map and part of the tiers.
- **Judgement** from pro players, summarised by hand from videos by [SpenLC](https://www.youtube.com/watch?v=mJf9oXefk7Y), [bobby](https://www.youtube.com/watch?v=5MsEbqp5lvE) and [Enraged](https://www.youtube.com/watch?v=InKyVlkf7i4): strategies, notes, draft rules and the other part of the tiers.

| File in [`backend/data/`](backend/data) | Content |
|---|---|
| [`prompts.yaml`](backend/data/prompts.yaml) | A common intro with general draft rules, the rules of each phase and the output format |
| [`meta/jan2027/manual.yaml`](backend/data/meta/jan2027/manual.yaml) | What is written by hand, mostly what pro players say. **Edit this one** |
| [`meta/jan2027/brawlers.yaml`](backend/data/meta/jan2027/brawlers.yaml) | Generated: categories, tier, note and counters of each brawler |
| [`meta/jan2027/maps.yaml`](backend/data/meta/jan2027/maps.yaml) | Generated: recommended picks, strategy and notes on every map |

- **Rebuild the meta:** `python -m scripts.build_meta` from `backend/` (with its virtualenv) mixes both sources again. Delete `backend/.cache/` first to download fresh numbers.
- **See a full prompt:** run `python -m scripts.main_console`. Sending it to GPT is optional.
- **Compare two prompts:** `python -m scripts.eval_prompts` asks GPT about 16 test drafts (around $0.01) and scores the answers.
- **New season:** new brawlers and maps also go into [`brawlers.ts`](frontend/src/lib/brawlers.ts) and [`maps.ts`](frontend/src/lib/maps.ts). A test checks that the web and the meta match.

## 🚀 Run it locally

You need Python 3.12+, Node 24, [pnpm](https://pnpm.io/), `make` and an OpenAI API key.

```bash
cp backend/.env.example backend/.env     # put your OpenAI key here
cp frontend/.env.example frontend/.env

make entorno    # install everything
make back       # API → http://localhost:8000/docs
make front      # web → http://localhost:8080   (in another terminal)
```

`make test`, `make lint` and `make format` check both parts. [GitHub Actions](.github/workflows) also checks formatting and the production build on every pull request.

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
| **Backend** | Python 3.12 · FastAPI · Pydantic v2 · OpenAI Structured Outputs | Vercel |

---

<div align="center">
<sub>Made by <b>Víctor Díez</b>. A free fan-made tool, not affiliated with or endorsed by Supercell. Brawl Stars and its assets belong to Supercell: see the <a href="https://supercell.com/en/fan-content-policy/">Fan Content Policy</a>.</sub>
</div>
