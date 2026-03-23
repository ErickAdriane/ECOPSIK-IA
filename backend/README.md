# ECOPSIKÉ Backend

## Requisitos

- Python 3.10+
- Oracle XE 21c (21.3.0.0)
- Poetry

## Configuração

Crie um arquivo `.env` na raiz do projeto (pasta `backend`) baseado no exemplo abaixo.

Variáveis:

- `ORACLE_DSN`: exemplo `localhost:1521/XEPDB1`
- `ORACLE_USER`: `c##ecopsikéia`
- `ORACLE_PASSWORD`: `ecopsiké`
- `APP_ENV`: `local` | `prod`

## Execução

Instalar dependências:

- `poetry install`

Rodar local:

- `poetry run uvicorn app.main:app --reload`

Rodar produção:

- `poetry run gunicorn -c gunicorn_conf.py app.main:app`

## Endpoints

- `GET /health`
- `POST /v1/triage`
