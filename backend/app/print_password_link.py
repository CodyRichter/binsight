"""Print a link that sets an account's password, for when no admin can sign in.

Run on the server: python -m app.print_password_link {username}
"""

import sys

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core import clock
from app.core.database import create_database_engine, open_write_session
from app.core.settings import load_settings
from app.features.auth import service
from app.models import Account, Role


def _account_id(session: Session, username: str) -> str:
    found = session.scalars(select(Account.id).where(Account.username == username.lower())).first()
    if found is None:
        admins = session.scalars(select(Account.username).where(Account.role == Role.admin))
        raise SystemExit(f'No account is named "{username}". Admins: {", ".join(admins)}.')
    return found


def main(arguments: list[str]) -> None:
    if len(arguments) != 1:
        raise SystemExit("Give one username: python -m app.print_password_link sam")
    settings = load_settings()
    engine = create_database_engine(settings.database_path)
    with open_write_session(engine) as session:
        account_id = _account_id(session, arguments[0])
        link = service.create_password_link(session, account_id, settings.app_address, clock.now())
    engine.dispose()
    sys.stdout.write(f"{link.address}\n")


if __name__ == "__main__":
    main(sys.argv[1:])
