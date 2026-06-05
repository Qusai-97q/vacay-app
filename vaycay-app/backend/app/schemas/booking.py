from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict, field_validator


class BookingCreate(BaseModel):
    room_id: int
    check_in: date
    check_out: date
    guests: int = Field(default=1, ge=1)
    special_requests: Optional[str] = None

    @field_validator("check_out")
    @classmethod
    def check_out_after_check_in(cls, v, info):
        if "check_in" in info.data and v <= info.data["check_in"]:
            raise ValueError("check_out must be after check_in")
        return v


class GuestDetailsInput(BaseModel):
    title: Optional[str] = None
    first_name: str
    last_name: str
    email: str
    phone: str
    country: Optional[str] = None
    city: Optional[str] = None
    special_requests: Optional[str] = None


class PaymentInput(BaseModel):
    card_number: str
    cardholder_name: str
    expiry: str
    cvv: str
    promo_code: Optional[str] = None


class BookingUpdate(BaseModel):
    status: Optional[str] = None
    check_in: Optional[date] = None
    check_out: Optional[date] = None


class BookingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    booking_id: int
    user_id: int
    room_id: int
    check_in: date
    check_out: date
    guests: int
    total_price: float
    status: str
    ref_number: str
    special_requests: Optional[str] = None
    created_at: datetime
    # enriched fields
    hotel_name: Optional[str] = None
    hotel_city: Optional[str] = None
    room_type: Optional[str] = None
    guest_name: Optional[str] = None
