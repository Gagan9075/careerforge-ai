from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ai.factory import get_ai_provider
from app.ai.model import ResumeAnalysis
from app.ai.schemas import ResumeAnalysisRequest, ResumeAnalysisResponse
from app.ai.service import AIService
from app.auth.dependencies import get_current_user
from app.core.database import get_db
from app.models.user import User
from app.resume.model import Resume

from app.core.rate_limit import RateLimiter
from app.ai.provider import MockAIProvider


router = APIRouter(
    prefix="/api/ai",
    tags=["AI"],
)

demo_limiter = RateLimiter(
    user_limit=3,
    global_limit=20,
    window_seconds=3600,
)

@router.post(
    "/analyze-resume",
    response_model=ResumeAnalysisResponse,
)
def analyze_resume(
    request: ResumeAnalysisRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resume = db.get(
        Resume,
        request.resume_id,
        with_for_update=True,
    )

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found",
        )

    if resume.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this resume",
        )

    ai_service = AIService(get_ai_provider())

    return ai_service.analyze_resume(
        db=db,
        resume=resume,
        user=current_user,
    )

@router.get("/resume-analysis/me", response_model=ResumeAnalysisResponse)
def get_my_resume_analysis(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resume = db.scalar(
        select(Resume).where(Resume.user_id == current_user.id)
    )

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found",
        )

    analysis = db.scalar(
        select(ResumeAnalysis).where(
            ResumeAnalysis.resume_id == resume.id
        )
    )

    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume analysis not found",
        )

    if analysis.updated_at < resume.updated_at:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                "Your resume has changed. "
                "Please generate a new AI analysis."
            ),
        )

    return ResumeAnalysisResponse(
        overall_feedback=analysis.overall_feedback,
        strengths=analysis.strengths,
        missing_skills=analysis.missing_skills,
        recommended_skills=analysis.recommended_skills,
        project_feedback=analysis.project_feedback,
        improvement_suggestions=analysis.improvement_suggestions,
    )


@router.post(
    "/demo-analysis",
    response_model=ResumeAnalysisResponse,
)
def analyze_demo_resume(
    current_user: User = Depends(get_current_user),
):
    provider = get_ai_provider()

    if isinstance(provider, MockAIProvider):
        raise HTTPException(
            status_code=503,
            detail="A real AI provider is not configured.",
        )

    demo_limiter.check(str(current_user.id))

    prompt = """
You are a professional career advisor.

Analyze this fictional sample resume.

Candidate: Fictional Student
Degree: Computer Science
Skills: Python, Java, SQL, Git
Experience: Academic projects
Projects:
- Student Management System
- Weather Dashboard

Return only valid JSON with exactly these fields:

{
    "overall_feedback": "string",
    "strengths": ["string"],
    "missing_skills": ["string"],
    "recommended_skills": ["string"],
    "project_feedback": ["string"],
    "improvement_suggestions": ["string"]
}

Do not invent qualifications.
Provide practical recommendations.
Do not include markdown or code fences.
"""

    try:
        response = provider.generate(prompt)

        result = (
            ResumeAnalysisResponse.model_validate_json(
                response
            )
        )

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Unable to generate demo analysis.",
        )

    return result