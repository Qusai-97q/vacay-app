"""System admin endpoints: dashboard, user management, analytics."""
from datetime import datetime, timedelta
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_role
from app.models import User, Hotel, Booking, Room, Payment, Review

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/dashboard")
def dashboard(
    db: Session = Depends(get_db),
    _: User = Depends(require_role("system_admin")),
):
    total_users = db.query(func.count(User.user_id)).scalar() or 0
    total_hotels = db.query(func.count(Hotel.hotel_id)).filter(Hotel.status == "active").scalar() or 0
    pending_hotels = db.query(func.count(Hotel.hotel_id)).filter(Hotel.status == "pending").scalar() or 0
    total_bookings = db.query(func.count(Booking.booking_id)).scalar() or 0
    revenue = db.query(func.coalesce(func.sum(Payment.amount), 0)).filter(Payment.status == "completed").scalar() or 0

    return {
        "total_users": int(total_users),
        "partner_hotels": int(total_hotels),
        "pending_hotels": int(pending_hotels),
        "total_bookings": int(total_bookings),
        "platform_revenue": float(revenue),
    }


@router.get("/analytics")
def analytics(
    db: Session = Depends(get_db),
    _: User = Depends(require_role("system_admin")),
):
    """Hotel performance league + revenue trend."""
    rows = (
        db.query(
            Hotel.hotel_id,
            Hotel.name,
            Hotel.city,
            Hotel.country,
            func.coalesce(func.sum(Booking.total_price), 0).label("revenue"),
            func.count(Booking.booking_id).label("bookings"),
            func.coalesce(func.avg(Review.rating), 0).label("rating"),
        )
        .outerjoin(Room, Room.hotel_id == Hotel.hotel_id)
        .outerjoin(Booking, Booking.room_id == Room.room_id)
        .outerjoin(Review, Review.hotel_id == Hotel.hotel_id)
        .filter(Hotel.status == "active")
        .group_by(Hotel.hotel_id, Hotel.name, Hotel.city, Hotel.country)
        .order_by(func.sum(Booking.total_price).desc().nulls_last())
        .all()
    )
    league = [
        {
            "hotel_id": r.hotel_id,
            "name": r.name,
            "location": ", ".join(filter(None, [r.city, r.country])),
            "revenue": float(r.revenue),
            "bookings": int(r.bookings),
            "rating": round(float(r.rating), 1),
        }
        for r in rows
    ]
    return {"hotel_league": league}


@router.get("/users")
def list_users(
    q: Optional[str] = None,
    role: Optional[str] = None,
    db: Session = Depends(get_db),
    _: User = Depends(require_role("system_admin")),
):
    query = db.query(User)
    if q:
        like = f"%{q}%"
        query = query.filter((User.name.ilike(like)) | (User.email.ilike(like)))
    if role:
        query = query.filter(User.role == role)
    users = query.order_by(User.created_at.desc()).all()
    return [
        {
            "user_id": u.user_id,
            "name": u.name,
            "email": u.email,
            "role": u.role,
            "created_at": u.created_at,
            "booking_count": db.query(func.count(Booking.booking_id)).filter(Booking.user_id == u.user_id).scalar() or 0,
        }
        for u in users
    ]


@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    me: User = Depends(require_role("system_admin")),
):
    if user_id == me.user_id:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
    user = db.query(User).filter(User.user_id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    return {"deleted": True}
