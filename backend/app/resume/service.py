from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.user import User
from app.resume.model import Resume
from app.resume.schemas import ResumeCreate, ResumeUpdate


def get_resume(
    db: Session,
    user: User,
) -> Resume | None:

    return db.scalar(
        select(Resume).where(
            Resume.user_id == user.id
        )
    )


# ==================================================
# CREATE RESUME
# ==================================================

def create_resume(
    db: Session,
    user: User,
    resume_data: ResumeCreate,
) -> Resume:

    existing_resume = get_resume(db, user)

    if existing_resume:
        raise ValueError("Resume already exists")

    resume = Resume(
        user_id=user.id,
        **resume_data.model_dump(),
    )

    db.add(resume)
    db.commit()
    db.refresh(resume)

    return resume


# ==================================================
# UPDATE RESUME
# ==================================================

def update_resume(
    db: Session,
    user: User,
    resume_data: ResumeUpdate,
) -> Resume | None:

    resume = get_resume(db, user)

    if not resume:
        return None

    update_data = resume_data.model_dump(
        exclude_unset=True
    )

    for field, value in update_data.items():
        setattr(resume, field, value)

    db.commit()
    db.refresh(resume)

    return resume