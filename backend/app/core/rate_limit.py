from collections import deque
from threading import Lock
from time import monotonic

from fastapi import HTTPException


class RateLimiter:

    def __init__(
        self,
        user_limit: int,
        global_limit: int,
        window_seconds: int,
    ):
        self.user_limit = user_limit
        self.global_limit = global_limit
        self.window_seconds = window_seconds

        self.requests = deque()
        self.lock = Lock()

    def check(self, user_id: str) -> None:

        with self.lock:

            now = monotonic()
            cutoff = now - self.window_seconds

            while (
                self.requests
                and self.requests[0][0] <= cutoff
            ):
                self.requests.popleft()

            user_requests = sum(
                1
                for _, request_user in self.requests
                if request_user == user_id
            )

            if (
                user_requests >= self.user_limit
                or len(self.requests) >= self.global_limit
            ):
                raise HTTPException(
                    status_code=429,
                    detail=(
                        "Request limit reached. "
                        "Please try again later."
                    ),
                )

            self.requests.append((now, user_id))
            