from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlmodel import Session, select, func
from datetime import datetime, timezone
from typing import Optional
from database import get_session

from auth import get_current_user, get_admin_user
from models import User, Service
from schemas import (
    ServiceCreate,
    ServiceUpdate,
    ServiceResponse,
    PaginatedServices,
)

services_router = APIRouter(
    prefix="/api/services", tags=["services"], dependencies=[Depends(get_current_user)]
)


@services_router.get("", response_model=PaginatedServices)
def list_services(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    search: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(True),
    session: Session = Depends(get_session),
):
    query = select(Service)
    if is_active is not None:
        query = query.where(Service.is_active == is_active)
    if search:
        query = query.where(Service.name.ilike(f"%{search}%"))

    total = session.exec(select(func.count()).select_from(query.subquery())).one()
    items = session.exec(query.offset((page - 1) * page_size).limit(page_size)).all()
    return PaginatedServices(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
    )


@services_router.get("/{service_id}", response_model=ServiceResponse)
def get_service(
    service_id: int,
    session: Session = Depends(get_session),
):
    service = session.get(Service, service_id)
    if not service:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Service not found"
        )
    return service


@services_router.post(
    "", response_model=ServiceResponse, status_code=status.HTTP_201_CREATED
)
def create_service(
    body: ServiceCreate,
    session: Session = Depends(get_session),
    _: User = Depends(get_admin_user),
):
    service = Service(**body.model_dump())
    session.add(service)
    session.commit()
    session.refresh(service)
    return service


@services_router.patch("/{service_id}", response_model=ServiceResponse)
def update_service(
    service_id: int,
    body: ServiceUpdate,
    session: Session = Depends(get_session),
    _: User = Depends(get_admin_user),
):
    service = session.get(Service, service_id)
    if not service:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Service not found"
        )

    updates = body.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(service, field, value)
    service.updated_at = datetime.now(timezone.utc)
    session.add(service)
    session.commit()
    session.refresh(service)
    return service


@services_router.delete("/{service_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_service(
    service_id: int,
    session: Session = Depends(get_session),
    _: User = Depends(get_admin_user),
):
    service = session.get(Service, service_id)
    if not service:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Service not found"
        )
    session.delete(service)
    session.commit()
