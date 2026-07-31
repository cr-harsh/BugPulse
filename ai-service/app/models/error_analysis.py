from pydantic import BaseModel, Field
from typing import Any, Dict, Optional

class ErrorAnalysisRequest(BaseModel):
    """Payload sent from the Node backend to the AI service.

    All fields are optional because the event may not contain every piece of data,
    but at least `message` and `stackTrace` are expected for a useful analysis.
    """

    message: str = Field(..., description="Error message string")
    stackTrace: Optional[str] = Field(None, description="Full stack trace text")
    errorType: Optional[str] = Field(None, description="Error type / name")
    environment: Optional[str] = Field(None, description="Project environment (e.g., production)")
    browser: Optional[str] = Field(None, description="Browser identifier from user-agent parsing")
    operatingSystem: Optional[str] = Field(None, description="Operating system identifier")
    url: Optional[str] = Field(None, description="Current page URL where error occurred")
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Additional custom metadata")

class ErrorAnalysis(BaseModel):
    """Structured analysis returned by Groq.

    Field names here must match the embedded `aiAnalysis` subdocument on the
    Issue model in the Node server (server/src/models/Issue.js) exactly,
    since the server saves this object onto the issue as-is.
    """

    summary: str = Field(..., description="One or two sentence summary of the error")
    probableRootCause: str = Field(..., description="Concise description of the likely cause")
    explanation: str = Field(..., description="Why the model arrived at this conclusion")
    suggestedFix: str = Field(..., description="Concrete steps or code changes to fix it")
    debuggingSteps: str = Field(..., description="How to further investigate/confirm the cause")
    preventionTips: str = Field(..., description="How to avoid this class of error in future")
    confidence: float = Field(..., description="Model's confidence in this analysis, 0-1")
    severityAssessment: str = Field(..., description="One of low|medium|high|critical")


class ErrorAnalysisResponse(BaseModel):
    analysis: ErrorAnalysis = Field(..., description="Structured AI analysis result")
