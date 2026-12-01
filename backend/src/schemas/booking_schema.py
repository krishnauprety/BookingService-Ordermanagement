from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from models import BookingStatus
from .service_schema import ServiceResponse
from .auth_schema import UserResponse


class BookingCreate(BaseModel):
    service_id: int
    booking_date: datetime
    notes: Optional[str] = None


class BookingStatusUpdate(BaseModel):
    status: BookingStatus


class BookingResponse(BaseModel):
    id: int
    customer_id: int
    service_id: int
    booking_date: datetime
    status: BookingStatus
    notes: Optional[str]
    created_at: datetime
    updated_at: datetime
    service: Optional[ServiceResponse] = None
    customer: Optional[UserResponse] = None


class PaginatedBookings(BaseModel):
    items: list[BookingResponse]
    total: int
    page: int
    page_size: int
