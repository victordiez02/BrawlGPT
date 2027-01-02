# Comandos de desarrollo, para lanzarlos desde la raiz del repositorio.
#
#   make entorno    instala o ajusta las librerias de las tres partes
#   make test       tests de las tres   (make test back / front / meta)
#   make lint       lint y tipos        (make lint back / front / meta)
#   make format     formatea el codigo  (make format back / front / meta)
#   make back       levanta la API en http://localhost:8000
#   make front      levanta la web en http://localhost:8080
#   make meta       comprueba si hay un meta nuevo
#
# "meta" es la skill de Claude Code que genera el meta, aparte del backend y del
# frontend.

# Python con el que se crea el entorno virtual si aun no existe.
PYTHON ?= python

# Ruta del Python del entorno virtual, relativa a backend/.
ifeq ($(OS),Windows_NT)
VENV_PY := .venv/Scripts/python.exe
else
VENV_PY := .venv/bin/python
endif

# Las comillas hacen falta para que cmd.exe acepte las barras "/".
PY := "$(VENV_PY)"

META := .claude/skills/nuevo-meta

# En "make test front", "front" elige la parte en vez de levantar la web.
TAREAS := $(filter test lint format,$(MAKECMDGOALS))
PARTES := $(or $(filter back front meta,$(MAKECMDGOALS)),back front meta)

.PHONY: entorno entorno-back entorno-front entorno-meta test test-back test-front \
	test-meta lint lint-back lint-front lint-meta format format-back format-front \
	format-meta back front meta

entorno: entorno-back entorno-front entorno-meta

entorno-back: backend/$(VENV_PY)
	cd backend && $(PY) -m pip install -q --disable-pip-version-check -r requirements-dev.txt
	cd backend && $(PY) scripts/sync_env.py requirements-dev.txt

backend/$(VENV_PY):
	cd backend && $(PYTHON) -m venv .venv

# Sin optimisticRepeatInstall=false, pnpm no repone un paquete borrado a mano.
entorno-front:
	cd frontend && pnpm install --config.optimisticRepeatInstall=false

entorno-meta: $(META)/$(VENV_PY)
	cd $(META) && $(PY) -m pip install -q --disable-pip-version-check -r requirements.txt

$(META)/$(VENV_PY):
	cd $(META) && $(PYTHON) -m venv .venv

test: $(addprefix test-,$(PARTES))
lint: $(addprefix lint-,$(PARTES))
format: $(addprefix format-,$(PARTES))

test-back:
	cd backend && $(PY) -m pytest

test-front:
	cd frontend && pnpm run test

test-meta:
	cd $(META) && $(PY) -m pytest

lint-back:
	cd backend && $(PY) -m ruff check .
	cd backend && $(PY) -m pyright --pythonpath $(PY)

lint-front:
	cd frontend && pnpm run lint
	cd frontend && pnpm run typecheck

lint-meta:
	cd $(META) && $(PY) -m ruff check .
	cd $(META) && $(PY) -m pyright --pythonpath $(PY)

format-back:
	cd backend && $(PY) -m ruff format .

format-front:
	cd frontend && pnpm run format

format-meta:
	cd $(META) && $(PY) -m ruff format .

ifeq ($(TAREAS),)

back:
	cd backend && $(PY) -m uvicorn main:app --reload

front:
	cd frontend && pnpm run dev

meta:
	cd $(META) && $(PY) scripts/check_meta.py --force

else

# Si falla una parte, se comprueba igualmente la otra.
MAKEFLAGS += --keep-going

back front meta:
	@cd .

endif
