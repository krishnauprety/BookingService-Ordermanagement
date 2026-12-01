from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlmodel import Session, select, func
from datetime import datetime, timezone
from typing import Optional
from database import get_session
from auth import get_current_user
from models import Booking, BookingStatus, VALID_TRANSITIONS, Service, User
from schemas import BookingCreate, BookingResponse, PaginatedBookings

bookings_router = APIRouter(prefix="/api/bookings", tags=["bookings"])


@bookings_router.post("", response_model=BookingResponse, status_code=status.HTTP_201_CREATED)
def create_booking(
    body: BookingCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    service = session.get(Service, body.service_id)
    if not service or not service.is_active:
        raise HTTPException(status_code=404, detail="Service not found or inactive")

    booking = Booking(
        customer_id=current_user.id,
        service_id=body.service_id,
        booking_date=body.booking_date,
        notes=body.notes,
    )
    session.add(booking)
    session.commit()
    session.refresh(booking)
    return booking


@bookings_router.get("", response_model=PaginatedBookings)
def list_my_bookings(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    status: Optional[BookingStatus] = Query(None),
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    query = select(Booking).where(Booking.customer_id == current_user.id)
    if status:
        query = query.where(Booking.status == status)

    total = session.exec(select(func.count()).select_from(query.subquery())).one()
    items = session.exec(query.offset((page - 1) * page_size).limit(page_size)).all()
    return PaginatedBookings(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
    )


@bookings_router.get("/{booking_id}", response_model=BookingResponse)
def get_booking(
    booking_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    booking = session.get(Booking, booking_id)
    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found"
        )
    if booking.customer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view this booking",
        )
    return booking


@bookings_router.patch("/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking(
    booking_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    booking = session.get(Booking, booking_id)
    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found"
        )
    if booking.customer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to cancel this booking",
        )
    if BookingStatus.CANCELLED not in VALID_TRANSITIONS[booking.status]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot cancel a booking with status '{booking.status}'",
        )

    booking.status = BookingStatus.CANCELLED
    booking.updated_at = datetime.now(timezone.utc)
    session.add(booking)
    session.commit()
    session.refresh(booking)
    return booking
