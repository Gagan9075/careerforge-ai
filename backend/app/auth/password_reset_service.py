import hashlib
import logging
import secrets

from datetime import datetime, timedelta, timezone
from html import escape
from urllib.parse import urlencode

from fastapi import HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.auth.password_reset_model import PasswordResetToken
from app.core.config import settings
from app.core.security import hash_password, verify_password
from app.models.user import User
from app.notifications.email_service import EmailService


logger = logging.getLogger(__name__)


class PasswordResetService:

    TOKEN_EXPIRY_MINUTES = 15
    REQUEST_COOLDOWN_SECONDS = 60
    MAX_REQUESTS_PER_HOUR = 5

    GENERIC_MESSAGE = (
        "If an account exists with this email address, "
        "a password reset link will be sent."
    )

    @staticmethod
    def hash_token(token: str) -> str:
        return hashlib.sha256(
            token.encode("utf-8")
        ).hexdigest()

    @staticmethod
    def invalidate_tokens(
        db: Session,
        user_id,
        now: datetime,
    ) -> None:

        db.execute(
            update(PasswordResetToken)
            .where(
                PasswordResetToken.user_id == user_id,
                PasswordResetToken.used_at.is_(None),
            )
            .values(used_at=now)
        )

    @classmethod
    def request_password_reset(
        cls,
        db: Session,
        email: str,
    ) -> str:

        now = datetime.now(timezone.utc)

        user = db.execute(
            select(User)
            .where(User.email == email.strip())
            .with_for_update()
        ).scalar_one_or_none()

        if not user or not user.is_active:
            db.rollback()
            return cls.GENERIC_MESSAGE

        recent_requests = db.execute(
            select(PasswordResetToken)
            .where(
                PasswordResetToken.user_id == user.id,
                PasswordResetToken.created_at
                >= now - timedelta(hours=1),
            )
            .order_by(
                PasswordResetToken.created_at.desc()
            )
        ).scalars().all()

        if len(recent_requests) >= cls.MAX_REQUESTS_PER_HOUR:
            db.rollback()
            return cls.GENERIC_MESSAGE

        if recent_requests:
            last_request = recent_requests[0]

            elapsed = (
                now - last_request.created_at
            ).total_seconds()

            if elapsed < cls.REQUEST_COOLDOWN_SECONDS:
                db.rollback()
                return cls.GENERIC_MESSAGE

        cls.invalidate_tokens(db, user.id, now)

        raw_token = secrets.token_urlsafe(48)

        reset_token = PasswordResetToken(
            user_id=user.id,
            token_hash=cls.hash_token(raw_token),
            expires_at=now + timedelta(
                minutes=cls.TOKEN_EXPIRY_MINUTES
            ),
        )

        recipient = user.email
        full_name = user.full_name

        db.add(reset_token)
        db.commit()

        reset_url = (
            f"{settings.frontend_url.rstrip('/')}"
            f"/reset-password?"
            f"{urlencode({'token': raw_token})}"
        )

        try:
            cls.send_reset_email(
                email=recipient,
                full_name=full_name,
                reset_url=reset_url,
            )

        except Exception:
            logger.error(
                "Password reset email delivery failed."
            )

        return cls.GENERIC_MESSAGE

    @classmethod
    def reset_password(
        cls,
        db: Session,
        token: str,
        new_password: str,
    ) -> str:

        token_hash = cls.hash_token(token)

        user_id = db.execute(
            select(PasswordResetToken.user_id)
            .where(
                PasswordResetToken.token_hash == token_hash
            )
        ).scalar_one_or_none()

        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid or expired password reset link.",
            )

        user = db.execute(
            select(User)
            .where(User.id == user_id)
            .with_for_update()
        ).scalar_one_or_none()

        reset_token = db.execute(
            select(PasswordResetToken)
            .where(
                PasswordResetToken.token_hash == token_hash
            )
            .with_for_update()
        ).scalar_one_or_none()

        now = datetime.now(timezone.utc)

        if (
            not user
            or not user.is_active
            or not reset_token
            or reset_token.used_at is not None
            or reset_token.expires_at <= now
        ):
            db.rollback()

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid or expired password reset link.",
            )

        user.password_hash = hash_password(new_password)

        user.token_version += 1

        cls.invalidate_tokens(db, user.id, now)

        db.commit()

        return "Password reset successfully. Please sign in again."

    @classmethod
    def change_password(
        cls,
        db: Session,
        user: User,
        current_password: str,
        new_password: str,
    ) -> str:

        locked_user = db.execute(
            select(User)
            .where(User.id == user.id)
            .with_for_update()
            .execution_options(populate_existing=True)
        ).scalar_one_or_none()

        if not locked_user or not locked_user.is_active:
            db.rollback()

            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Account is unavailable.",
            )

        if not verify_password(
            current_password,
            locked_user.password_hash,
        ):
            db.rollback()

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is incorrect.",
            )

        if current_password == new_password:
            db.rollback()

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="New password must be different.",
            )

        locked_user.password_hash = hash_password(
            new_password
        )

        locked_user.token_version += 1

        cls.invalidate_tokens(
            db,
            locked_user.id,
            datetime.now(timezone.utc),
        )

        db.commit()

        return "Password changed successfully. Please sign in again."

    @staticmethod
    def send_reset_email(
        email: str,
        full_name: str,
        reset_url: str,
    ) -> None:

        safe_name = escape(full_name)
        safe_url = escape(reset_url, quote=True)

        subject = "Reset your CareerForge AI password"

        html_content = f"""
        <!DOCTYPE html>
        <html>
        <body style="
            background:#f4f4f5;
            font-family:Arial,sans-serif;
            padding:30px;
        ">

            <div style="
                max-width:560px;
                margin:auto;
                background:#ffffff;
                border-radius:16px;
                padding:35px;
                border:1px solid #e4e4e7;
            ">

                <h1 style="color:#4f46e5;">
                    CareerForge AI
                </h1>

                <h2>Reset your password</h2>

                <p>Hello {safe_name},</p>

                <p>
                    We received a request to reset
                    your CareerForge AI account password.
                </p>

                <p style="margin:30px 0;">
                    <a href="{safe_url}"
                       style="
                           background:#4f46e5;
                           color:white;
                           padding:14px 24px;
                           text-decoration:none;
                           border-radius:8px;
                           display:inline-block;
                       ">
                        Reset Password
                    </a>
                </p>

                <p>
                    This link expires in 15 minutes
                    and can only be used once.
                </p>

                <p>
                    If you did not request a password reset,
                    you can safely ignore this email.
                </p>

                <hr style="border:1px solid #eeeeee;">

                <p style="font-size:12px;color:#71717a;">
                    CareerForge AI — Your intelligent
                    career companion.
                </p>

            </div>
        </body>
        </html>
        """

        text_content = (
            f"Hello {full_name},\n\n"
            "Reset your CareerForge AI password using "
            "the following link:\n\n"
            f"{reset_url}\n\n"
            "This link expires in 15 minutes.\n\n"
            "If you did not request this reset, "
            "ignore this email."
        )

        EmailService().send_email(
            to_email=email,
            subject=subject,
            html_content=html_content,
            text_content=text_content,
        )