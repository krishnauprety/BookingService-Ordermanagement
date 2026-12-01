from sqlmodel import SQLModel, Field, Relationship
from decimal import Decimal
from datetime import datetime, timezone
from typing import Optional, List


class Service(SQLModel, table=True):
    __tablename__ = "services"

    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(index=True, max_length=255)
    description: Optional[str] = Field(default=None)
    price: Decimal = Field(max_digits=10, decimal_places=2, ge=0)
    duration_minutes: int = Field(ge=1)
    is_active: bool = Field(default=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    bookings: List["Booking"] = Relationship(back_populates="service")
