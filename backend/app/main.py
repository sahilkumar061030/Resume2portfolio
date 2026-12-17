"""FastAPI application factory, CORS configuration, and global exception handlers."""

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import health, resume
from app.core.config import get_settings
from app.schemas.profile import ErrorResponse
from app.utils.errors import ResumeAppError


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    settings = get_settings()

    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        docs_url="/api/docs",
        redoc_url="/api/redoc",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["*"],
    )

    @app.exception_handler(ResumeAppError)
    async def resume_app_error_handler(_request: Request, exc: ResumeAppError) -> JSONResponse:
        payload = ErrorResponse(error_code=exc.error_code, message=exc.message)
        return JSONResponse(status_code=exc.status_code, content=payload.model_dump())

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(_request: Request, _exc: Exception) -> JSONResponse:
        payload = ErrorResponse(
            error_code="INTERNAL_SERVER_ERROR",
            message="An unexpected error occurred while processing your resume. Please try again.",
        )
        return JSONResponse(status_code=500, content=payload.model_dump())

    app.include_router(health.router, prefix="/api")
    app.include_router(resume.router, prefix="/api")

    return app


app = create_app()
