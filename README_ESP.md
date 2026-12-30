<div align="center">

<img src="frontend/public/logo.svg" alt="BrawlGPT" width="300" />

### Gana la partida desde el draft

Un asistente con IA para los drafts competitivos de Brawl Stars: dile el mapa, los baneos y los picks<br />y te dice qué brawler elegir, y por qué.

<a href="https://brawl-gpt.vercel.app/"><img src="https://img.shields.io/badge/▶_Abrir_la_app-FBCD29?style=for-the-badge" alt="Abrir la app" /></a>
&nbsp;
<a href="https://brawlgpt-backend-762078704585.europe-west1.run.app/docs"><img src="https://img.shields.io/badge/API_docs-00A779?style=for-the-badge" alt="API docs" /></a>

[English](README.md) · **Español**

<img src="docs/demos/es/draft.webp" alt="La IA estudia el draft, propone cinco parejas y una de ellas pasa al tablero" width="100%" />

</div>

## 🎮 Qué hace

Vas copiando el draft de tu partida según ocurre. Cuando le toca a tu equipo, la IA propone **cinco opciones**, cada una con su victoria estimada y una explicación corta. Con un clic, la opción pasa al tablero.

<table>
  <tr>
    <td width="50%"><img src="docs/demos/es/landing.webp" alt="Portada" /></td>
    <td width="50%"><img src="docs/demos/es/maps.webp" alt="Selección de mapa" /></td>
  </tr>
  <tr>
    <td align="center"><sub>La portada</sub></td>
    <td align="center"><sub><b>1.</b> Elige el mapa</sub></td>
  </tr>
  <tr>
    <td><img src="docs/demos/es/recommendations.webp" alt="Tablero del draft con las recomendaciones de la IA" /></td>
    <td><img src="docs/demos/es/completed.webp" alt="Los dos equipos con el draft completado" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>2.</b> Añade baneos y picks, y pregunta a la IA</sub></td>
    <td align="center"><sub><b>3.</b> Draft completado</sub></td>
  </tr>
</table>

Además: en español e inglés, arrastrar para intercambiar picks, clic derecho para banear y una calavera que se toma mal que ignores sus consejos.

## 🧠 Cómo funciona

GPT no tira de lo que recuerda del juego. La API le entrega todo lo que puede usar (mapa, estrategia, tiers y counters) y solo le deja responder con brawlers que sigan libres.

```mermaid
sequenceDiagram
    participant W as 🖥️ Web (React)
    participant A as ⚙️ API (FastAPI)
    participant G as 🤖 GPT-6 Luna
    W->>A: Mapa, baneos y picks en orden
    Note over A: Comprueba los nombres<br/>Deduce la fase y los equipos<br/>Monta el prompt con los YAML
    A->>G: Prompt + esquema JSON estricto
    G-->>A: 5 opciones
    A-->>W: Brawlers, victoria estimada y porqué
```

### El draft tiene 4 fases

Los equipos eligen en el orden **A · B B · A A · B**, y cada fase tiene [su propio prompt](backend/data/prompts.yaml) con sus prioridades:

| Fase | Picks | Qué busca la IA |
|:---:|:---:|---|
| 1 | 1º | Un buen pick inicial que sea difícil de counterear |
| 2 | 2º y 3º | Una pareja con sinergia que responda al primer pick |
| 3 | 4º y 5º | Una pareja que gane a los dos brawlers rivales |
| 4 | 6º | El brawler que gane a más rivales (solo lo puede poner la IA) |

### Qué lee GPT exactamente

Este es el mensaje de la animación de arriba, recortado. Acompaña a las instrucciones de la fase 3 (todo lo que recibe GPT está en inglés):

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
available_brawlers: # 82 en total
  - { name: 8-Bit, tier: A, countered_by_enemies: Penny }
  - { name: Amber, tier: A, categories: Control }
```

Y la primera de las cinco opciones que respondió:

```json
{
  "brawlers": ["Buster", "Squeak"],
  "probability": 63,
  "en": "Buster answers the aggressive front line, while Squeak pressures the backline and checks the turret-based defense. This pairing adds sturdy lane control around your existing pick.",
  "es": "Buster frena la presión agresiva, mientras Squeak amenaza la retaguardia y responde a la defensa basada en torretas. La pareja aporta control sólido de carriles junto a tu elección actual."
}
```

### Barreras de seguridad

- **Sin brawlers inventados.** El esquema JSON enumera los disponibles: no puede responder uno baneado o ya elegido.
- **El cliente decide poco.** Solo envía mapa, baneos y picks; el servidor deduce la fase y a quién le toca.
- **La clave no sale del backend.** Cada recomendación cuesta unos 0,0008 $, y la API acepta al día 50 por IP y 500 en total.

> [!NOTE]
> El porcentaje de victoria es una estimación de la IA, no una estadística real, y el consejo vale lo que valgan los datos: ahora reflejan el meta de **marzo de 2025**, con **89 brawlers** y **9 mapas** (Atrapagemas, Balón Brawl y Zona Restringida). Los de Hockey Brawl y Noqueo se ven bloqueados.

## 📚 Los datos del juego

Todo lo que lee GPT está en YAML, para revisarlo y editarlo sin tocar código:

| Fichero de [`backend/data/`](backend/data) | Contenido |
|---|---|
| [`prompts.yaml`](backend/data/prompts.yaml) | Una introducción común, las reglas de cada fase y el formato de salida |
| [`meta/mar2025/brawlers.yaml`](backend/data/meta/mar2025/brawlers.yaml) | Categorías, y tier y counters de cada brawler |
| [`meta/mar2025/maps.yaml`](backend/data/meta/mar2025/maps.yaml) | Picks recomendados y estrategia de cada mapa |

- **Ver un prompt completo:** ejecuta `python -m scripts.main_console` desde `backend/` (con su entorno virtual). Enviarlo a GPT es opcional.
- **Desbloquear un mapa:** añádelo a `maps.yaml` y pon su `status` a `ready` en [`maps.ts`](frontend/src/lib/maps.ts). Un test comprueba que ambos coinciden.
- **Nuevo meta:** añade una carpeta en `meta/` y apunta `META_VERSION` a ella.

## 🚀 Arrancarlo en local

Necesitas Python 3.11 o superior, Node 24, [pnpm](https://pnpm.io/), `make` y una clave de la API de OpenAI.

```bash
cp backend/.env.example backend/.env     # pon aquí tu clave de OpenAI
cp frontend/.env.example frontend/.env

make entorno    # instala todo
make back       # API → http://localhost:8000/docs
make front      # web → http://localhost:8080   (en otra terminal)
```

`make test`, `make lint` y `make format` revisan las dos partes. [GitHub Actions](.github/workflows) comprueba además el formato, la compilación de producción y la imagen Docker en cada pull request.

<details>
<summary><b>Sin <code>make</code></b></summary>

```bash
# desde backend/
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
uvicorn main:app --reload

# desde frontend/
pnpm install
pnpm dev
```

</details>

## 🗂️ Estructura

```text
BrawlGPT/
├── frontend/src/
│   ├── components/    Tablero, lista de brawlers, panel de la IA y su calavera
│   ├── lib/           Reglas del draft, cliente de la API, brawlers y mapas
│   └── i18n/          Español e inglés
└── backend/
    ├── app/
    │   ├── draft.py   Convierte un draft en un prompt  ← empieza por aquí
    │   ├── gpt.py     Llama a OpenAI con el esquema estricto
    │   └── limits.py  Límites diarios
    ├── data/          Prompts y meta (YAML)
    └── tests/
```

| | Hecho con | Desplegado en |
|---|---|---|
| **Frontend** | React 19 · TypeScript · Vite · Tailwind · shadcn/ui · Motion · i18next | Vercel |
| **Backend** | Python 3.11 · FastAPI · Pydantic v2 · Structured Outputs de OpenAI | Google Cloud Run |

---

<div align="center">
<sub>Hecho por <b>Víctor Díez</b>. Herramienta gratuita de un fan, sin afiliación ni respaldo de Supercell. Brawl Stars y sus activos pertenecen a Supercell: consulta la <a href="https://supercell.com/en/fan-content-policy/">Fan Content Policy</a>.</sub>
</div>
