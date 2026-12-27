from datetime import datetime, timedelta
from typing import Annotated

from fastapi import Depends, Request

from app.core.errors import AppError

FREE_TRIES = 5
WAIT = timedelta(minutes=1)
FORGOTTEN_AFTER = timedelta(minutes=15)


class PasswordTries:
    """Wrong passwords lately given for each username, whether or not it has an account."""

    # Only used while holding the database's write lock, so tries are counted one at a time.
    def __init__(self) -> None:
        self._wrong: dict[str, tuple[int, datetime]] = {}

    def refuse_if_too_many(self, username: str, now: datetime) -> None:
        """Refuse another try within a minute of the last, once several in a row were wrong."""
        count, last = self._wrong.get(username, (0, now))
        if count >= FREE_TRIES and now - last < WAIT:
            raise AppError(
                429, "too_many_tries", "Too many wrong passwords. Wait a minute, then try again."
            )

    def note_wrong(self, username: str, now: datetime) -> None:
        lately = {
            name: (count, last)
            for name, (count, last) in self._wrong.items()
            if now - last < FORGOTTEN_AFTER
        }
        count, _last = lately.get(username, (0, now))
        self._wrong = {**lately, username: (count + 1, now)}

    def forget(self, username: str) -> None:
        self._wrong.pop(username, None)


def password_tries(request: Request) -> PasswordTries:
    tries: PasswordTries = request.app.state.password_tries
    return tries


AppPasswordTries = Annotated[PasswordTries, Depends(password_tries)]
