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

class ErrorAnalysisResponse(BaseModel):
    """Structured analysis returned by Groq.

    The `analysis` field contains a free‑form JSON object produced by the LLM –
    callers should treat it as opaque but can rely on a consistent shape:
    ```json
    {
      "rootCause": "...",
      "severitySuggestion": "low|medium|high|critical",
      "recommendations": ["...", "..."],
      "explanation": "..."
    }
    ```
    """

    analysis: Dict[str, Any] = Field(..., description="Structured AI analysis result")
