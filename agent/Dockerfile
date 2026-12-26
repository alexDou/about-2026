# The Agent for Cloud Run. Build it from this folder (infra/google/README.md).
FROM ghcr.io/astral-sh/uv:python3.14-trixie-slim AS build
WORKDIR /app
# Compiled ahead, so that a start does not compile thousands of modules first.
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy UV_PYTHON_DOWNLOADS=never
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev --no-install-project
COPY src/app ./src/app
RUN python -m compileall -q src

FROM python:3.14-slim-trixie
WORKDIR /app
COPY --from=build /app /app
ENV PATH=/app/.venv/bin:$PATH PYTHONUNBUFFERED=1
USER nobody
# Cloud Run says on which port it calls.
CMD ["sh", "-c", "exec uvicorn --app-dir src --factory app.main:create_app --host 0.0.0.0 --port ${PORT:-8080}"]
