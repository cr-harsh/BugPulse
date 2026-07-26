from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.config.settings import settings
from app.models.error_analysis import (
    ErrorAnalysisRequest,
    ErrorAnalysisResponse,
)
from app.services.error_analysis_service import error_analysis_service

app = FastAPI(
    title="BugPulse AI Service",
    description="AI-powered error analysis microservice for BugPulse",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.allowed_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check():
    return {
        "success": True,
        "message": "BugPulse AI service is running",
    }


@app.post("/analyze-error", response_model=ErrorAnalysisResponse)
async def analyze_error(request: ErrorAnalysisRequest):
    """Receive an error event payload, run Groq analysis, and return structured result.

    Errors are handled explicitly to provide clear HTTP status codes.
    """
    try:
        result = await error_analysis_service.analyze(request)
        return result
    except ValueError as ve:
        # Invalid JSON from Groq or missing API key
        raise HTTPException(status_code=500, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=502, detail="AI analysis service unavailable")

