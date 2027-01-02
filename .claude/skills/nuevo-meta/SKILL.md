---
name: nuevo-meta
description: Genera el meta de una temporada nueva de BrawlGPT (tiers, counters, mapas y brawlers nuevos) juntando las estadísticas de BrawlZone con transcripciones de vídeos de jugadores profesionales, y actualiza la web. Úsala cuando el aviso al abrir la sesión diga que hay meta nuevo, cuando el usuario pregunte si hay un meta nuevo o pida actualizar, rehacer o generar el meta, hable de temporada nueva, brawlers o mapas nuevos o un parche de balance, o diga que ha dejado transcripciones en docs/meta.
---

# Generar el meta de una temporada nueva

El proceso tiene una parada en medio: las transcripciones las descarga el usuario,
porque YouTube bloquea las descargas desde aquí (yt-dlp y youtube-transcript-api
piden iniciar sesión). Primero se le piden y, cuando las deje, se genera todo.

Los nombres de carpeta de un meta son mes en inglés y año: `jan2027`, `may2027`.
Todo lo que entra va en `docs/meta/<version>/` (fuera de git) y lo que sale en
`backend/data/meta/<version>/`.

## 1. Ver qué ha cambiado

```bash
python .claude/skills/nuevo-meta/scripts/check_meta.py --force
```

Cuenta si hay temporada de Ranked, brawlers o mapas nuevos respecto al meta
activo. Díselo al usuario; si está al día, no hay nada más que hacer. Un parche
de balance sin temporada, brawlers ni mapas nuevos no se detecta: si el usuario
dice que lo ha habido, sigue igualmente. Si hay brawlers nuevos pero la temporada no ha
cambiado, o acaba de salir un parche, los vídeos del meta nuevo quizá aún no
existan: dilo y deja que decida si seguir o esperar.

## 2. Pedir las transcripciones y parar

Busca en la web los vídeos publicados **después** del cambio y comprueba la fecha
de cada uno; uno anterior habla de otro meta. Fuentes que ya sirvieron:

| Autor | Qué buscar | Qué aporta |
|---|---|---|
| SpenLC (exprofesional) | «ranked cheat sheet season N» y su tier list | Picks por mapa y tiers |
| bobby (exprofesional) | resumen del meta y guía de draft | Segunda opinión |
| Enraged (NAVI) u otro campeón del mundo | cómo draftear o jugar | Estrategia y reglas de draft |

Dale los enlaces al usuario y explícale:

- Descargar cada transcripción con la extensión TranscriptGrab, o desde YouTube:
  descripción del vídeo → «Mostrar transcripción» → copiar y pegar en un archivo.
- Dejar los archivos en `docs/meta/<version>/` (crea la carpeta tú antes).
- Opcional: capturas de las tier lists o tablas que solo se ven en pantalla.

Termina el turno ahí y espera. No generes el meta solo con cifras salvo que lo
pida.

## 3. Leer las transcripciones

Léelas enteras. Son subtítulos automáticos y destrozan los nombres: contrástalos
con la lista de brawlers. La otra vez «Nigel» era Najia, «Apeit» 8-Bit, «Ali»
Alli, «Serious» Sirius, «Phinks» Finx y «Fun-to-Frogs» Thunder Frogs. Lo que no
puedas interpretar con seguridad, déjalo fuera y apúntalo para contárselo.

## 4. Escribir `docs/meta/<version>/manual.yaml`

Resume ahí lo que dicen, en inglés (es lo que se envía a GPT). Nada inventado: si
los vídeos no dicen algo, se deja vacío. Todas las claves son opcionales.

```yaml
tiers:                      # la tier list de los profesionales
  S: [Surge, Nori]
  A: [Otis, Emz]
categories:                 # solo las categorías que cambien, enteras
  Tank: [Ash, Bibi, Bull]
counters:                   # "brawler: quién le gana", si lo mencionan
  Mr. P: [Edgar, Nori]
notes:                      # una o dos frases por brawler, para cualquier mapa
  Otis: Safe anti-tank with good range and vision.
maps:
  Hard Rock Mine:
    indestructible_walls: true   # obligatorio en mapas nuevos
    first_pick: [Surge, Rico]
    other_picks: [Gus, Janet]
    last_pick: []
    strategy: >-
      El plan general del mapa, sin nombrar brawlers.
    notes:
      Gus: One of the two best gem carriers.
```

Las categorías y los muros indestructibles que falten se heredan del meta activo.
En un mapa nuevo, los muros salen de la Brawl Stars Wiki (Fandom). Las
categorías Antitank y Wallbreaker de un brawler nuevo no las da BrawlZone:
dedúcelas de sus habilidades y ponlas aquí.

## 5. Generar

La skill tiene su propio entorno (`make entorno` lo crea). Antes de generar,
comprueba que BrawlZone se sigue pudiendo leer:

```bash
cd .claude/skills/nuevo-meta && .venv/Scripts/python.exe -m pytest -m live
```

Y después, desde la raíz:

```bash
.claude/skills/nuevo-meta/.venv/Scripts/python.exe .claude/skills/nuevo-meta/scripts/build_meta.py <version>
```

Tarda unos 5 minutos: descarga una página cada 1,5 s, como piden las condiciones
de BrawlZone, y las guarda en `docs/meta/<version>/cache/`. Revisa lo que
imprime: contradicciones entre cifras y profesionales, mapas sin datos y
categorías puestas por defecto. Si no consigue leer BrawlZone, es que han
cambiado la web: arregla `scripts/brawlzone.py`.

Reglas que aplica (cuéntaselas al usuario si pregunta por un dato): los counters
salen de las partidas (3 puntos de ventaja y 200 partidas como mínimo); el tier
es la media de cifras y profesionales, y en empate ganan las cifras.

## 6. Actualizar la web

- `frontend/src/lib/brawlers.ts`: brawlers nuevos. Las imágenes, siempre de
  contenido oficial del juego: el CDN de brawlify y, si no lo tiene todavía, el
  render oficial de la wiki en `frontend/public/resources/brawlers/` (añadiendo su
  id a `OWN_MODELS`). Una rareza nueva toca además `styles.ts`, `BrawlerGrid.tsx`
  y las traducciones.
- `frontend/src/lib/maps.ts`: mapas y modos, con su nombre oficial en español
  (`https://brawlzone.net/es/ranked`). Un modo nuevo necesita su imagen en
  `frontend/public/resources/banners/` y entrar en `MODES` de `build_meta.py`.
- La versión nueva en `backend/app/config.py`, `backend/.env.example`,
  `backend/tests/conftest.py`, `backend/tests/test_data.py` y
  `frontend/src/lib/data.test.ts`.
- `README.md` y `README_ESP.md`: fecha del meta, cifras y enlaces a los vídeos.

## 7. Comprobar y cerrar

- `make test` y `make lint` (backend, frontend y esta skill), y `pnpm build` en
  `frontend/`. Si cambias un script de la skill, añade su test en `tests/`.
- Abre la web y mira que carguen las imágenes de los brawlers y mapas nuevos.
- `python -m scripts.eval_prompts` llama a GPT y cuesta dinero: pregunta antes.
- Commits en español y sin co-autor. No subas nada sin que lo pida.
- Al entregar, di qué decisiones has tomado tú (tiers muy discutidos, nombres
  interpretados, datos que faltan) y recuérdale que, si tiene `META_VERSION` en
  Vercel, hay que cambiarla.

El aviso al abrir una sesión es un hook `SessionStart` en
`.claude/settings.json` que ejecuta `scripts/check_meta.py`. Va en git, así que
funciona en cualquier ordenador con Python donde se clone el proyecto.
