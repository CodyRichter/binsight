from typing import Annotated

from fastapi import Depends, Request

from app.models import Actor, ActorKind, Role


# Both read what the role check every router in main.py runs has set before its routes.
def app_actor(request: Request) -> Actor:
    return Actor(ActorKind.app, request.state.username)


def role_sees_private_details(role: Role) -> bool:
    """Whether a role sees prices, serial numbers, order links and files; View does not."""
    return role != Role.viewer


def sees_private_details(request: Request) -> bool:
    return role_sees_private_details(request.state.role)


AppActor = Annotated[Actor, Depends(app_actor)]
SeesPrivateDetails = Annotated[bool, Depends(sees_private_details)]
