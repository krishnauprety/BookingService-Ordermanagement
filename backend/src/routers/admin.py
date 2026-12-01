from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlmodel import Session, select, func
from datetime import datetime, date
from typing import Optional
from database import get_session
from models.booking import Booking, BookingStatus, VALID_TRANSITIONS
from models import User
from schemas import (
    BookingResponse,
    BookingStatusUpdate,
    PaginatedBookings,
)
from auth import get_admin_user
from schemas import UserResponse

admin_router = APIRouter(
    prefix="/api/admin", tags=["admin"], dependencies=[Depends(get_admin_user)]
)


@admin_router.get("/bookings", response_model=PaginatedBookings)
def list_all_bookings(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    status: Optional[BookingStatus] = Query(
        None, description="Filter by booking status"
    ),
    date_from: Optional[date] = Query(
        None, description="Filter bookings from this date (inclusive)"
    ),
    date_to: Optional[date] = Query(
        None, description="Filter bookings to this date (inclusive)"
    ),
    session: Session = Depends(get_session),
):
    query = select(Booking)
    if status:
        query = query.where(Booking.status == status)
    if date_from:
        query = query.where(
            Booking.booking_date >= datetime.combine(date_from, datetime.min.time())
        )
    if date_to:
        query = query.where(
            Booking.booking_date <= datetime.combine(date_to, datetime.max.time())
        )

    total = session.exec(select(func.count()).select_from(query.subquery())).one()
    items = session.exec(
        query.order_by(Booking.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()
    return PaginatedBookings(items=items, total=total, page=page, page_size=page_size)


@admin_router.get("/bookings/{booking_id}", response_model=BookingResponse)
def get_booking_detail(
    booking_id: int,
    session: Session = Depends(get_session),
):
    booking = session.get(Booking, booking_id)
    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found"
        )
    return booking


@admin_router.patch("/bookings/{booking_id}/status", response_model=BookingResponse)
def update_booking_status(
    booking_id: int,
    body: BookingStatusUpdate,
    session: Session = Depends(get_session),
):
    booking = session.get(Booking, booking_id)
    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found"
        )

    if body.status not in VALID_TRANSITIONS[booking.status]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid transition: '{booking.status}' → '{body.status}'",
        )

    booking.status = body.status
    booking.updated_at = datetime.utcnow()
    session.add(booking)
    session.commit()
    session.refresh(booking)
    return booking


@admin_router.get("/users", response_model=list[UserResponse])
def list_users(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    session: Session = Depends(get_session),
):
    users = session.exec(
        select(User).offset((page - 1) * page_size).limit(page_size)
    ).all()
    return users
