import os
import asyncio
import logging
from typing import Any, Dict

import httpx
from langchain_groq import ChatGroq
from langchain_core.prompts import PromptTemplate

from app.config.settings import settings
from app.models.error_analysis import ErrorAnalysisRequest, ErrorAnalysisResponse

logger = logging.getLogger(__name__)

# Prompt template for structured analysis. Field names MUST match the
# ErrorAnalysis pydantic model and the Issue.aiAnalysis schema in Mongoose.
PROMPT = PromptTemplate(
    input_variables=[
        "message",
        "stack_trace",
        "error_type",
        "environment",
        "browser",
        "operating_system",
        "url",
        "metadata",
    ],
    template="""
You are an expert software engineer. Analyze the following error information and return ONLY a raw JSON object (no markdown code fences, no commentary) with exactly these keys:
- summary: string, one or two sentence summary of the error
- probableRootCause: string, concise description of the likely cause
- explanation: string, why you arrived at this conclusion
- suggestedFix: string, concrete steps or code changes to fix it
- debuggingSteps: string, how to further investigate/confirm the cause
- preventionTips: string, how to avoid this class of error in future
- confidence: number between 0 and 1
- severityAssessment: one of "low", "medium", "high", "critical"

Error Message: {message}
Error Type: {error_type}
Stack Trace: {stack_trace}
Environment: {environment}
Browser: {browser}
Operating System: {operating_system}
URL: {url}
Metadata: {metadata}
""",
)

class ErrorAnalysisService:
    def __init__(self):
        api_key = settings.groq_api_key or os.getenv("GROQ_API_KEY")
        if not api_key:
            raise ValueError("GROQ_API_KEY is missing. Set it in the .env or environment.")
        self.model_name = settings.groq_model or os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
        self.llm = ChatGroq(model=self.model_name, api_key=api_key, temperature=0.2, max_tokens=1024)
        self.client = httpx.AsyncClient(timeout=15)

    async def _run_prompt(self, request: ErrorAnalysisRequest) -> str:
        prompt = PROMPT.format(
            message=request.message,
            error_type=request.errorType or "",
            stack_trace=request.stackTrace or "",
            environment=request.environment or "",
            browser=request.browser or "",
            operating_system=request.operatingSystem or "",
            url=request.url or "",
            metadata=request.metadata or {},
        )
        result = await self.llm.ainvoke(prompt)
        return result.content

    async def analyze(self, request: ErrorAnalysisRequest) -> ErrorAnalysisResponse:
        import json
        import re

        try:
            raw_output = await self._run_prompt(request)

            # Groq/Llama models often wrap JSON in ```json ... ``` fences
            # even when told not to. Strip that before parsing.
            cleaned = raw_output.strip()
            fence_match = re.search(r"```(?:json)?\s*(\{.*\})\s*```", cleaned, re.DOTALL)
            if fence_match:
                cleaned = fence_match.group(1)

            analysis_json = json.loads(cleaned)
            return ErrorAnalysisResponse(analysis=analysis_json)
        except json.JSONDecodeError as e:
            logger.error("Failed to parse Groq JSON output: %s", e)
            raise ValueError("AI service returned invalid JSON.")
        except Exception:
            logger.exception("Error during AI analysis")
            raise

# Provide a singleton for easy import elsewhere
error_analysis_service = ErrorAnalysisService()
