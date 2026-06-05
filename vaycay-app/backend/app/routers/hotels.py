from datetime import date
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, and_, or_
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_role
from app.models import Hotel, Room, Booking, Review, User
from app.schemas import HotelCreate, HotelOut, HotelUpdate

router = APIRouter(prefix="/api/hotels", tags=["hotels"])


def _enrich_hotel(db: Session, hotel: Hotel) -> dict:
    """Add avg_rating, review_count, min_price to a hotel."""
    data = HotelOut.model_validate(hotel).model_dump()
    avg = db.query(func.avg(Review.rating)).filter(Review.hotel_id == hotel.hotel_id).scalar()
    count = db.query(func.count(Review.review_id)).filter(Review.hotel_id == hotel.hotel_id).scalar()
    min_p = db.query(func.min(Room.price_per_night)).filter(
        Room.hotel_id == hotel.hotel_id, Room.status == "active"
    ).scalar()
    data["avg_rating"] = float(avg) if avg else None
    data["review_count"] = int(count) if count else 0
    data["min_price"] = float(min_p) if min_p else None
    return data


@router.get("", response_model=List[HotelOut])
def list_hotels(
    city: Optional[str] = None,
    country: Optional[str] = None,
    q: Optional[str] = Query(None, description="search by name, city, or country"),
    status: Optional[str] = "active",
    db: Session = Depends(get_db),
):
    query = db.query(Hotel)
    if status:
        query = query.filter(Hotel.status == status)
    if city:
        query = query.filter(Hotel.city.ilike(f"%{city}%"))
    if country:
        query = query.filter(Hotel.country.ilike(f"%{country}%"))
    if q:
        like = f"%{q}%"
        query = query.filter(or_(
            Hotel.name.ilike(like), Hotel.city.ilike(like), Hotel.country.ilike(like)
        ))
    hotels = query.order_by(Hotel.hotel_id.desc()).all()
    return [_enrich_hotel(db, h) for h in hotels]


@router.get("/admin/all", response_model=List[HotelOut])
def list_all_hotels_admin(
    db: Session = Depends(get_db),
    _: User = Depends(require_role("system_admin")),
):
    """All hotels (any status) — for system admin verification page."""
    hotels = db.query(Hotel).order_by(Hotel.created_at.desc()).all()
    return [_enrich_hotel(db, h) for h in hotels]


@router.get("/{hotel_id}", response_model=HotelOut)
def get_hotel(hotel_id: int, db: Session = Depends(get_db)):
    hotel = db.query(Hotel).filter(Hotel.hotel_id == hotel_id).first()
    if not hotel:
        raise HTTPException(status_code=404, detail="Hotel not found")
    return _enrich_hotel(db, hotel)


@router.post("", response_model=HotelOut)
def create_hotel(
    payload: HotelCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_role("hotel_admin", "system_admin")),
):
    hotel = Hotel(**payload.model_dump(), managed_by=user.user_id, status="pending")
    if user.role == "system_admin":
        hotel.status = "active"
    db.add(hotel)
    db.commit()
    db.refresh(hotel)
    return _enrich_hotel(db, hotel)


@router.patch("/{hotel_id}", response_model=HotelOut)
def update_hotel(
    hotel_id: int,
    payload: HotelUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    hotel = db.query(Hotel).filter(Hotel.hotel_id == hotel_id).first()
    if not hotel:
        raise HTTPException(status_code=404, detail="Hotel not found")
    # only the managing admin or a system_admin may edit
    if user.role != "system_admin" and hotel.managed_by != user.user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    # only system_admin may change status
    if payload.status is not None and user.role != "system_admin":
        raise HTTPException(status_code=403, detail="Only system admin can change status")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(hotel, k, v)
    db.commit()
    db.refresh(hotel)
    return _enrich_hotel(db, hotel)


@router.post("/{hotel_id}/approve", response_model=HotelOut)
def approve_hotel(
    hotel_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_role("system_admin")),
):
    hotel = db.query(Hotel).filter(Hotel.hotel_id == hotel_id).first()
    if not hotel:
        raise HTTPException(status_code=404, detail="Hotel not found")
    hotel.status = "active"
    db.commit()
    db.refresh(hotel)
    return _enrich_hotel(db, hotel)


@router.post("/{hotel_id}/reject", response_model=HotelOut)
def reject_hotel(
    hotel_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_role("system_admin")),
):
    hotel = db.query(Hotel).filter(Hotel.hotel_id == hotel_id).first()
    if not hotel:
        raise HTTPException(status_code=404, detail="Hotel not found")
    hotel.status = "rejected"
    db.commit()
    db.refresh(hotel)
    return _enrich_hotel(db, hotel)


@router.post("/{hotel_id}/suspend", response_model=HotelOut)
def suspend_hotel(
    hotel_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_role("system_admin")),
):
    hotel = db.query(Hotel).filter(Hotel.hotel_id == hotel_id).first()
    if not hotel:
        raise HTTPException(status_code=404, detail="Hotel not found")
    hotel.status = "suspended"
    db.commit()
    db.refresh(hotel)
    return _enrich_hotel(db, hotel)


@router.get("/my/managed", response_model=List[HotelOut])
def my_managed_hotels(
    db: Session = Depends(get_db),
    user: User = Depends(require_role("hotel_admin", "system_admin")),
):
    hotels = db.query(Hotel).filter(Hotel.managed_by == user.user_id).all()
    return [_enrich_hotel(db, h) for h in hotels]
