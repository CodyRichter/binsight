from typing import Annotated

from fastapi import Depends, Request

from app.models import Actor, ActorKind, Role


# Both read what the role check every router in main.py runs has set before its routes.
def app_actor(request: Request) -> Actor:
    return Actor(ActorKind.app, request.state.username)


def sees_private_details(request: Request) -> bool:
    role: Role = request.state.role
    return role != Role.viewer


AppActor = Annotated[Actor, Depends(app_actor)]
SeesPrivateDetails = Annotated[bool, Depends(sees_private_details)]
