import secrets
from datetime import datetime, date
from decimal import Decimal
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.security import get_current_user, require_role
from app.models import Booking, Room, Hotel, User, Payment
from app.schemas import (
    BookingCreate, BookingOut, BookingUpdate, PaymentInput
)

router = APIRouter(prefix="/api/bookings", tags=["bookings"])


def _gen_ref() -> str:
    return f"VCY-{datetime.utcnow().year}-{secrets.token_hex(3).upper()}"


def _enrich(booking: Booking) -> dict:
    data = BookingOut.model_validate(booking).model_dump()
    if booking.room:
        data["room_type"] = booking.room.type
        if booking.room.hotel:
            data["hotel_name"] = booking.room.hotel.name
            data["hotel_city"] = booking.room.hotel.city
    if booking.user:
        data["guest_name"] = booking.user.name
    return data


def _check_overlap(db: Session, room_id: int, check_in: date, check_out: date, exclude_id: Optional[int] = None):
    q = db.query(Booking).filter(
        Booking.room_id == room_id,
        Booking.status.in_(["pending", "confirmed"]),
        Booking.check_in < check_out,
        Booking.check_out > check_in,
    )
    if exclude_id:
        q = q.filter(Booking.booking_id != exclude_id)
    return q.first() is not None


@router.post("", response_model=BookingOut)
def create_booking(
    payload: BookingCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    room = db.query(Room).filter(Room.room_id == payload.room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    if room.status != "active":
        raise HTTPException(status_code=400, detail="Room not available")

    if _check_overlap(db, payload.room_id, payload.check_in, payload.check_out):
        raise HTTPException(status_code=409, detail="Room already booked for those dates")

    nights = (payload.check_out - payload.check_in).days
    if nights < 1:
        raise HTTPException(status_code=400, detail="Stay must be at least 1 night")

    subtotal = Decimal(str(room.price_per_night)) * nights
    taxes = (subtotal * Decimal("0.10")).quantize(Decimal("0.01"))
    total = (subtotal + taxes).quantize(Decimal("0.01"))

    booking = Booking(
        user_id=user.user_id,
        room_id=payload.room_id,
        check_in=payload.check_in,
        check_out=payload.check_out,
        guests=payload.guests,
        total_price=total,
        status="pending",
        ref_number=_gen_ref(),
        special_requests=payload.special_requests,
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return _enrich(booking)


@router.post("/{booking_id}/pay", response_model=BookingOut)
def pay_booking(
    booking_id: int,
    payload: PaymentInput,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Mock payment — never stores card details (per SRS REQ-2)."""
    booking = db.query(Booking).filter(Booking.booking_id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.user_id != user.user_id:
        raise HTTPException(status_code=403, detail="Not your booking")
    if booking.status not in ("pending",):
        raise HTTPException(status_code=400, detail=f"Booking is already {booking.status}")

    # mock gateway — simple validation
    digits = "".join(c for c in payload.card_number if c.isdigit())
    if len(digits) < 12 or len(digits) > 19:
        raise HTTPException(status_code=400, detail="Invalid card number")
    if not payload.cvv.isdigit() or len(payload.cvv) not in (3, 4):
        raise HTTPException(status_code=400, detail="Invalid CVV")

    payment = Payment(
        booking_id=booking.booking_id,
        amount=booking.total_price,
        method="card",
        status="completed",
    )
    db.add(payment)
    booking.status = "confirmed"
    db.commit()
    db.refresh(booking)
    return _enrich(booking)


@router.get("/me", response_model=List[BookingOut])
def my_bookings(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    bookings = (
        db.query(Booking)
        .options(joinedload(Booking.room).joinedload(Room.hotel), joinedload(Booking.user))
        .filter(Booking.user_id == user.user_id)
        .order_by(Booking.created_at.desc())
        .all()
    )
    return [_enrich(b) for b in bookings]


@router.get("/{booking_id}", response_model=BookingOut)
def get_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    booking = (
        db.query(Booking)
        .options(joinedload(Booking.room).joinedload(Room.hotel), joinedload(Booking.user))
        .filter(Booking.booking_id == booking_id)
        .first()
    )
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    # access control: owner, the hotel's admin, or system_admin
    if user.role == "system_admin":
        pass
    elif user.role == "hotel_admin":
        if booking.room.hotel.managed_by != user.user_id:
            raise HTTPException(status_code=403, detail="Not your booking")
    elif booking.user_id != user.user_id:
        raise HTTPException(status_code=403, detail="Not your booking")
    return _enrich(booking)


@router.patch("/{booking_id}", response_model=BookingOut)
def update_booking(
    booking_id: int,
    payload: BookingUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    booking = (
        db.query(Booking)
        .options(joinedload(Booking.room).joinedload(Room.hotel), joinedload(Booking.user))
        .filter(Booking.booking_id == booking_id)
        .first()
    )
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    # access control
    if user.role == "system_admin":
        pass
    elif user.role == "hotel_admin":
        if booking.room.hotel.managed_by != user.user_id:
            raise HTTPException(status_code=403, detail="Not your booking")
    elif booking.user_id != user.user_id:
        raise HTTPException(status_code=403, detail="Not your booking")

    # guests can only cancel
    if user.role == "guest" and payload.status and payload.status != "cancelled":
        raise HTTPException(status_code=403, detail="Guests can only cancel")

    if payload.check_in and payload.check_out:
        if _check_overlap(db, booking.room_id, payload.check_in, payload.check_out, exclude_id=booking.booking_id):
            raise HTTPException(status_code=409, detail="Room already booked for new dates")

    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(booking, k, v)
    db.commit()
    db.refresh(booking)
    return _enrich(booking)


@router.delete("/{booking_id}")
def delete_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    booking = db.query(Booking).filter(Booking.booking_id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if user.role != "system_admin" and booking.user_id != user.user_id:
        raise HTTPException(status_code=403, detail="Not your booking")
    db.delete(booking)
    db.commit()
    return {"deleted": True}


# Hotel-admin endpoints
@router.get("/hotel/{hotel_id}/all", response_model=List[BookingOut])
def bookings_for_hotel(
    hotel_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_role("hotel_admin", "system_admin")),
):
    hotel = db.query(Hotel).filter(Hotel.hotel_id == hotel_id).first()
    if not hotel:
        raise HTTPException(status_code=404, detail="Hotel not found")
    if user.role != "system_admin" and hotel.managed_by != user.user_id:
        raise HTTPException(status_code=403, detail="Not your hotel")

    bookings = (
        db.query(Booking)
        .options(joinedload(Booking.room).joinedload(Room.hotel), joinedload(Booking.user))
        .join(Room, Booking.room_id == Room.room_id)
        .filter(Room.hotel_id == hotel_id)
        .order_by(Booking.created_at.desc())
        .all()
    )
    return [_enrich(b) for b in bookings]


@router.get("/admin/all", response_model=List[BookingOut])
def all_bookings_admin(
    db: Session = Depends(get_db),
    _: User = Depends(require_role("system_admin")),
):
    bookings = (
        db.query(Booking)
        .options(joinedload(Booking.room).joinedload(Room.hotel), joinedload(Booking.user))
        .order_by(Booking.created_at.desc())
        .all()
    )
    return [_enrich(b) for b in bookings]
