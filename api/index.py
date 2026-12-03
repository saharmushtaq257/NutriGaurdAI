"""Vercel serverless entry point for the NutriGuard AI FastAPI backend.

Vercel's Python runtime serves the ASGI `app` object directly, so the whole
local FastAPI service (health, model card, food groups, screening) runs at
/api/* in production with no separate server to keep alive.
"""

from backend.app.main import app  # noqa: F401  (exported for Vercel)
