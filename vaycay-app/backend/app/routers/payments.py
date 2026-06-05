from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models import Booking, Payment, User
from app.schemas import PaymentCreate, PaymentOut

router = APIRouter(prefix="/api/payments", tags=["payments"])


@router.post("", response_model=PaymentOut)
def process_payment(
    payload: PaymentCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    booking = db.query(Booking).filter(Booking.booking_id == payload.booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.user_id != user.user_id:
        raise HTTPException(status_code=403, detail="Not your booking")
    if booking.payment:
        raise HTTPException(status_code=400, detail="Already paid")

    # SRS REQ: never store full card numbers. We pretend the gateway accepted it.
    # Basic surface validation only.
    if len(payload.card_number.replace(" ", "")) < 12:
        raise HTTPException(status_code=400, detail="Invalid card number")

    payment = Payment(
        booking_id=booking.booking_id,
        amount=booking.total_price,
        method=payload.method,
        status="paid",
    )
    booking.status = "confirmed"
    db.add(payment)
    db.commit()
    db.refresh(payment)
    return payment


@router.get("/booking/{booking_id}", response_model=PaymentOut)
def get_payment(
    booking_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    booking = db.query(Booking).filter(Booking.booking_id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.user_id != user.user_id and user.role not in {"hotel_admin", "system_admin"}:
        raise HTTPException(status_code=403, detail="Forbidden")
    if not booking.payment:
        raise HTTPException(status_code=404, detail="No payment found")
    return booking.payment
