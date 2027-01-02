<div align="center">

<img src="frontend/public/logo.svg" alt="BrawlGPT" width="300" />

### Gana la partida desde el draft

Un asistente con IA para los drafts competitivos de Brawl Stars: dile el mapa, los baneos y los picks<br />y te dice qué brawler elegir, y por qué.

<a href="https://brawl-gpt.vercel.app/"><img src="https://img.shields.io/badge/▶_Abrir_la_app-FBCD29?style=for-the-badge" alt="Abrir la app" /></a>

[English](README.md) · **Español**

<img src="docs/demos/es/draft.webp" alt="La IA estudia el draft y propone cuatro parejas; se previsualizan en el tablero y se elige una" width="100%" />

</div>

## 🎮 Qué hace

Vas copiando el draft de tu partida según ocurre. Al empezar cada turno, las casillas que puede rellenar la IA se ponen moradas y propone **cuatro opciones**, cada una con su victoria estimada y una frase que dice por qué. Pasa el ratón por una para verla en el tablero y haz clic para elegirla.

<table>
  <tr>
    <td width="50%"><img src="docs/demos/es/landing.webp" alt="Portada" /></td>
    <td width="50%"><img src="docs/demos/es/maps.webp" alt="Selección de mapa" /></td>
  </tr>
  <tr>
    <td align="center"><sub>La portada</sub></td>
    <td align="center"><sub><b>1.</b> Elige el modo y el mapa</sub></td>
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

Además: en español e inglés, funciona en el móvil, arrastrar para intercambiar o quitar picks, clic derecho para banear y una calavera que se toma mal que ignores sus consejos.

## 🧠 Cómo funciona

GPT no tira de lo que recuerda del juego. La API le entrega todo lo que puede usar (mapa, estrategia, tiers y counters) y solo le deja responder con brawlers que sigan libres.

```mermaid
sequenceDiagram
    participant W as 🖥️ Web (React)
    participant A as ⚙️ API (FastAPI)
    participant G as 🤖 GPT-6 Luna
    W->>A: Mapa, baneos y picks en orden
    Note over A: Comprueba los nombres<br/>Deduce la fase y los equipos<br/>Calcula enfrentamientos y candidatos<br/>Monta el prompt con los YAML
    A->>G: Prompt + esquema JSON estricto
    G-->>A: 4 opciones
    A-->>W: Brawlers, victoria estimada y porqué
```

### El draft tiene 4 turnos

Los equipos eligen en el orden **A · B B · A A · B**, y cada turno (una `phase` en el código) tiene [su propio prompt](backend/data/prompts.yaml) con sus prioridades:

| Turno | Picks | Qué busca la IA |
|:---:|:---:|---|
| 1 | 1º | Un buen pick inicial que sea difícil de counterear |
| 2 | 2º y 3º | Una pareja con sinergia que responda al primer pick |
| 3 | 4º y 5º | Una pareja que gane a los dos brawlers rivales |
| 4 | 6º | El brawler que gane a más rivales |

### Qué lee GPT exactamente

La API hace las cuentas antes de preguntar: quién gana a quién, quién puede castigar aún cada pick y qué brawlers merece la pena valorar. Este es el mensaje de un tercer turno, recortado. Acompaña a las instrucciones de ese turno (todo lo que recibe GPT está en inglés):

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
candidates: # 17 en total
  - { name: Hank, tier: S, map_fit: top, beats: Penny, threats: "Frank, Buster, Ash, …" }
  - { name: Buster, tier: A, map_fit: good, beats: Ollie, threats: Rosa }
  - { name: Leon, tier: A, categories: Assassin, beats: Ollie, threats: Stu }
```

Y la primera de las cuatro opciones que respondió:

```json
{
  "brawlers": ["Hank", "Leon"],
  "probability": 56,
  "en": "Hank shuts down Penny, while Leon can punish Ollie and add the aggression your team needs.",
  "es": "Hank frena a Penny, mientras Leon puede castigar a Ollie y aportar la agresividad que necesita el equipo."
}
```

### Barreras de seguridad

- **Sin brawlers inventados.** El esquema JSON solo enumera a los candidatos: no puede responder uno baneado o ya elegido.
- **El cliente decide poco.** Solo envía mapa, baneos y picks; el servidor deduce la fase y a quién le toca.
- **La clave no sale del backend.** Cada recomendación cuesta menos de 0,001 $ y hay límites diarios (50 por IP y 500 en total). La cuenta vive en memoria, así que en Vercel es solo aproximada: el tope real es el saldo de OpenAI.

> [!NOTE]
> El porcentaje de victoria es una estimación de la IA, no una estadística real, y el consejo vale lo que valgan los datos: reflejan el meta de **finales de diciembre de 2026**, con **111 brawlers** y los **24 mapas** de esa temporada de Ranked (Atrapagemas, Balón Brawl, Noqueo, Zona Restringida, Atraco y Caza Estelar). Los brawlers recién salidos entonces, como Rey y Ruby, aún no tienen datos.

## 📚 Los datos del juego

Todo lo que lee GPT está en YAML, para revisarlo sin leer el código. El meta junta dos fuentes:

- **Cifras** de [BrawlZone](https://brawlzone.net), calculadas con partidas reales de Ranked: counters, mejores brawlers de cada mapa y parte de los tiers.
- **Criterio** de jugadores profesionales, resumido a mano a partir de vídeos de [SpenLC](https://www.youtube.com/watch?v=mJf9oXefk7Y), [bobby](https://www.youtube.com/watch?v=5MsEbqp5lvE) y [Enraged](https://www.youtube.com/watch?v=InKyVlkf7i4): estrategias, notas, reglas de draft y la otra parte de los tiers.

| Fichero de [`backend/data/`](backend/data) | Contenido |
|---|---|
| [`prompts.yaml`](backend/data/prompts.yaml) | Una introducción común con reglas generales de draft, las de cada fase y el formato de salida |
| [`meta/jan2027/manual.yaml`](backend/data/meta/jan2027/manual.yaml) | Lo escrito a mano, sobre todo lo que cuentan los profesionales. **Este es el que se edita** |
| [`meta/jan2027/brawlers.yaml`](backend/data/meta/jan2027/brawlers.yaml) | Generado: categorías, y tier, nota y counters de cada brawler |
| [`meta/jan2027/maps.yaml`](backend/data/meta/jan2027/maps.yaml) | Generado: picks recomendados, estrategia y notas de cada mapa |

- **Rehacer el meta:** `python -m scripts.build_meta` desde `backend/` (con su entorno virtual) vuelve a juntar las dos fuentes. Borra antes `backend/.cache/` para descargar cifras nuevas.
- **Ver un prompt completo:** ejecuta `python -m scripts.main_console`. Enviarlo a GPT es opcional.
- **Comparar dos prompts:** `python -m scripts.eval_prompts` pregunta a GPT por 16 drafts de prueba (alrededor de 0,01 $) y puntúa las respuestas.
- **Nueva temporada:** los brawlers y mapas nuevos van además en [`brawlers.ts`](frontend/src/lib/brawlers.ts) y [`maps.ts`](frontend/src/lib/maps.ts). Un test comprueba que la web y el meta coinciden.

## 🚀 Arrancarlo en local

Necesitas Python 3.12 o superior, Node 24, [pnpm](https://pnpm.io/), `make` y una clave de la API de OpenAI.

```bash
cp backend/.env.example backend/.env     # pon aquí tu clave de OpenAI
cp frontend/.env.example frontend/.env

make entorno    # instala todo
make back       # API → http://localhost:8000/docs
make front      # web → http://localhost:8080   (en otra terminal)
```

`make test`, `make lint` y `make format` revisan las dos partes. [GitHub Actions](.github/workflows) comprueba además el formato y la compilación de producción en cada pull request.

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
| **Backend** | Python 3.12 · FastAPI · Pydantic v2 · Structured Outputs de OpenAI | Vercel |

---

<div align="center">
<sub>Hecho por <b>Víctor Díez</b>. Herramienta gratuita de un fan, sin afiliación ni respaldo de Supercell. Brawl Stars y sus activos pertenecen a Supercell: consulta la <a href="https://supercell.com/en/fan-content-policy/">Fan Content Policy</a>.</sub>
</div>
