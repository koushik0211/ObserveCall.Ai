
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from api.routes import router
from core.validator import (
    DuplicateCallError,
    CallNotFoundError,
    ValidationError,
)


def create_app() -> FastAPI:
    
    app = FastAPI(
        title="ObserveCall.AI",
        description="Call Quality Review Tool — Observe.AI Fullstack Challenge",
        version="1.0.0",
    )
    
    
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],           
        allow_methods=["*"],           
        allow_headers=["*"],           
    )
    
    @app.exception_handler(DuplicateCallError)
    async def duplicate_call_handler(request: Request, exc: DuplicateCallError):
        """409 Conflict — callId already exists."""
        return JSONResponse(
            status_code=409,
            content={
                "error": "DUPLICATE_CALL_ID",
                "message": exc.message,
                "status": 409,
            },
        )
    
    @app.exception_handler(CallNotFoundError)
    async def call_not_found_handler(request: Request, exc: CallNotFoundError):
        """404 Not Found — callId doesn't exist."""
        return JSONResponse(
            status_code=404,
            content={
                "error": "CALL_NOT_FOUND",
                "message": exc.message,
                "status": 404,
            },
        )
    
    @app.exception_handler(ValidationError)
    async def validation_error_handler(request: Request, exc: ValidationError):
        """422 Unprocessable Entity — business rule validation failed."""
        return JSONResponse(
            status_code=422,
            content={
                "error": "VALIDATION_ERROR",
                "message": exc.message,
                "status": 422,
            },
        )
    
    # ── Register Routes ──
    app.include_router(router)
    
    return app


# Create the app instance — this is what Uvicorn imports
app = create_app()
