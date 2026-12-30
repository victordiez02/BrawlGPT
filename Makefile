# Comandos de desarrollo, para lanzarlos desde la raiz del repositorio.
#
#   make entorno    instala o ajusta las librerias del backend y del frontend
#   make test       tests de los dos    (make test back / make test front)
#   make lint       lint y tipos        (make lint back / make lint front)
#   make format     formatea el codigo  (make format back / make format front)
#   make back       levanta la API en http://localhost:8000
#   make front      levanta la web en http://localhost:8080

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

# En "make test front", "front" elige la parte en vez de levantar la web.
TAREAS := $(filter test lint format,$(MAKECMDGOALS))
PARTES := $(or $(filter back front,$(MAKECMDGOALS)),back front)

.PHONY: entorno entorno-back entorno-front test test-back test-front \
	lint lint-back lint-front format format-back format-front back front

entorno: entorno-back entorno-front

entorno-back: backend/$(VENV_PY)
	cd backend && $(PY) -m pip install -q --disable-pip-version-check -r requirements-dev.txt
	cd backend && $(PY) scripts/sync_env.py requirements-dev.txt

backend/$(VENV_PY):
	cd backend && $(PYTHON) -m venv .venv

# Sin optimisticRepeatInstall=false, pnpm no repone un paquete borrado a mano.
entorno-front:
	cd frontend && pnpm install --config.optimisticRepeatInstall=false

test: $(addprefix test-,$(PARTES))
lint: $(addprefix lint-,$(PARTES))
format: $(addprefix format-,$(PARTES))

test-back:
	cd backend && $(PY) -m pytest

test-front:
	cd frontend && pnpm run test

lint-back:
	cd backend && $(PY) -m ruff check .
	cd backend && $(PY) -m pyright --pythonpath $(PY)

lint-front:
	cd frontend && pnpm run lint
	cd frontend && pnpm run typecheck

format-back:
	cd backend && $(PY) -m ruff format .

format-front:
	cd frontend && pnpm run format

ifeq ($(TAREAS),)

back:
	cd backend && $(PY) -m uvicorn main:app --reload

front:
	cd frontend && pnpm run dev

else

# Si falla una parte, se comprueba igualmente la otra.
MAKEFLAGS += --keep-going

back front:
	@cd .

endif
