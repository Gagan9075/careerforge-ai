import logging

from pathlib import Path
from uuid import uuid4

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
)

from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.core.database import get_db
from app.models.user import User

from app.resume.extractor import extract_resume_text
from app.resume.model import Resume
from app.resume.parser import parse_resume_text
from app.resume.schemas import ResumeUploadResponse


logger = logging.getLogger(__name__)


router = APIRouter(
    prefix="/api/resume",
    tags=["Resume Upload"],
)


UPLOAD_DIR = Path("uploads/resumes")

UPLOAD_DIR.mkdir(
    parents=True,
    exist_ok=True,
)


ALLOWED_EXTENSIONS = {
    ".pdf",
    ".docx",
}

MAX_FILE_SIZE = 5 * 1024 * 1024


@router.post(
    "/upload",
    response_model=ResumeUploadResponse,
)
def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    extension = Path(
        file.filename or ""
    ).suffix.lower()

    # 1. Validate file extension

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are supported",
        )

    # 2. Validate file size

    file_content = file.file.read(
        MAX_FILE_SIZE + 1
    )

    if not file_content:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty",
        )

    if len(file_content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="File size must be 5 MB or less",
        )

    # 3. Basic file signature validation

    if (
        extension == ".pdf"
        and not file_content.startswith(b"%PDF-")
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF document",
        )

    if (
        extension == ".docx"
        and not file_content.startswith(b"PK")
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid DOCX document",
        )

    # 4. Generate a temporary filename

    filename = (
        f"{current_user.id}_{uuid4()}{extension}"
    )

    file_path = UPLOAD_DIR / filename

    try:

        # 5. Save temporary document

        file_path.write_bytes(file_content)

        # 6. Extract resume text

        try:

            extracted_text = extract_resume_text(
                file_path
            )

        except Exception:

            logger.warning(
                "Resume document extraction failed."
            )

            raise HTTPException(
                status_code=400,
                detail=(
                    "Unable to read this document. "
                    "Please upload a valid PDF or DOCX file."
                ),
            )

        # 7. Prevent empty resume replacement

        if not extracted_text.strip():

            raise HTTPException(
                status_code=400,
                detail=(
                    "No readable text was found. "
                    "Scanned or image-only documents "
                    "are not currently supported."
                ),
            )

        # 8. Parse resume

        parsed_resume = parse_resume_text(
            extracted_text
        )

        parsed_sections = {
            section: bool(
                parsed_resume.get(section, "").strip()
            )
            for section in (
                "summary",
                "skills",
                "experience",
                "education",
                "projects",
                "certifications",
            )
        }

        if not any(parsed_sections.values()):

            raise HTTPException(
                status_code=400,
                detail=(
                    "No supported resume sections were found. "
                    "Use standard headings such as Skills, "
                    "Education, Experience or Projects."
                ),
            )

        # 9. Generate resume title

        title = (
            parsed_resume["header"].splitlines()[0]
            if parsed_resume["header"]
            else "Uploaded Resume"
        )

        title = title.strip()[:150]

        if len(title) < 2:
            title = "Uploaded Resume"

        # 10. Prepare validated database fields

        def limit_text(value, max_length):

            if not value:
                return None

            return value.strip()[:max_length] or None

        resume_data = {
            "title": title,

            "name": limit_text(
                parsed_resume["name"], 150
            ),

            "email": limit_text(
                parsed_resume["email"], 255
            ),

            "phone": limit_text(
                parsed_resume["phone"], 30
            ),

            "location": limit_text(
                parsed_resume["location"], 150
            ),

            "summary": parsed_resume["summary"] or None,
            "skills": parsed_resume["skills"] or None,
            "experience": parsed_resume["experience"] or None,
            "education": parsed_resume["education"] or None,
            "projects": parsed_resume["projects"] or None,

            "certifications":
                parsed_resume["certifications"] or None,
        }

        # 11. Find existing resume

        existing_resume = (
            db.query(Resume)
            .filter(
                Resume.user_id == current_user.id
            )
            .first()
        )

        if existing_resume:

            for field, value in resume_data.items():

                setattr(
                    existing_resume,
                    field,
                    value,
                )

            resume = existing_resume

        else:

            resume = Resume(
                user_id=current_user.id,
                **resume_data,
            )

            db.add(resume)

        # 12. Save parsed resume

        db.commit()
        db.refresh(resume)

        return {
            "message":
                "Resume uploaded and parsed successfully",

            "resume_id": str(resume.id),

            "filename": filename,

            "original_filename": file.filename,

            "user_id": str(current_user.id),

            "parsed_sections": parsed_sections,
        }

    except HTTPException:

        db.rollback()

        raise

    except Exception:

        db.rollback()

        logger.exception(
            "Resume processing failed."
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to process resume. Please try again.",
        )

    finally:

        # 13. Remove temporary document

        try:

            file_path.unlink(missing_ok=True)

        except OSError:

            logger.warning(
                "Unable to remove temporary resume document."
            )