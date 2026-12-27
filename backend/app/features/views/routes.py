from fastapi import APIRouter

from app.core import clock
from app.core.access import SeesPrivateDetails
from app.core.database import ReadSession
from app.core.errors import refusals
from app.core.pagination import DEFAULT_LIMIT, Limit, Page
from app.features.items import service as items
from app.features.items.service import Item
from app.features.views import service
from app.features.views.schemas import ViewName, ViewSummary

router = APIRouter(prefix="/views")


@router.get("", operation_id="list_views", responses=refusals(400, 422))
def list_views(
    session: ReadSession, limit: Limit = DEFAULT_LIMIT, cursor: str | None = None
) -> Page[ViewSummary]:
    return service.list_views(session, clock.now(), limit, cursor)


@router.get("/{view}", operation_id="list_view_rows", responses=refusals(400, 422))
def list_view_rows(
    view: ViewName,
    session: ReadSession,
    sees_private_details: SeesPrivateDetails,
    limit: Limit = DEFAULT_LIMIT,
    cursor: str | None = None,
) -> Page[Item]:
    rows = service.list_view_rows(session, view, clock.now(), limit, cursor)
    return items.page_for(rows, sees_private_details)
