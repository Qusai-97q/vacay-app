from datetime import date
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_role
from app.models import Room, Hotel, Booking, User
from app.schemas import RoomCreate, RoomOut, RoomUpdate

router = APIRouter(prefix="/api/rooms", tags=["rooms"])


@router.get("/hotel/{hotel_id}", response_model=List[RoomOut])
def list_rooms_for_hotel(
    hotel_id: int,
    check_in: Optional[date] = None,
    check_out: Optional[date] = None,
    db: Session = Depends(get_db),
):
    """Public: list rooms for a hotel. If dates given, exclude rooms with overlapping bookings."""
    query = db.query(Room).filter(Room.hotel_id == hotel_id, Room.status == "active")
    rooms = query.all()

    if check_in and check_out:
        # find rooms with overlapping confirmed bookings
        overlapping = db.query(Booking.room_id).filter(
            Booking.room_id.in_([r.room_id for r in rooms]),
            Booking.status.in_(["pending", "confirmed"]),
            Booking.check_in < check_out,
            Booking.check_out > check_in,
        ).all()
        blocked_ids = {row[0] for row in overlapping}
        rooms = [r for r in rooms if r.room_id not in blocked_ids]

    return rooms


@router.get("/admin/hotel/{hotel_id}", response_model=List[RoomOut])
def list_rooms_for_hotel_admin(
    hotel_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_role("hotel_admin", "system_admin")),
):
    """Admin view — includes inactive rooms."""
    hotel = db.query(Hotel).filter(Hotel.hotel_id == hotel_id).first()
    if not hotel:
        raise HTTPException(status_code=404, detail="Hotel not found")
    if user.role != "system_admin" and hotel.managed_by != user.user_id:
        raise HTTPException(status_code=403, detail="Not your hotel")
    return db.query(Room).filter(Room.hotel_id == hotel_id).all()


@router.get("/{room_id}", response_model=RoomOut)
def get_room(room_id: int, db: Session = Depends(get_db)):
    room = db.query(Room).filter(Room.room_id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    return room


@router.post("", response_model=RoomOut)
def create_room(
    payload: RoomCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_role("hotel_admin", "system_admin")),
):
    hotel = db.query(Hotel).filter(Hotel.hotel_id == payload.hotel_id).first()
    if not hotel:
        raise HTTPException(status_code=404, detail="Hotel not found")
    if user.role != "system_admin" and hotel.managed_by != user.user_id:
        raise HTTPException(status_code=403, detail="Not your hotel")
    room = Room(**payload.model_dump())
    db.add(room)
    db.commit()
    db.refresh(room)
    return room


@router.patch("/{room_id}", response_model=RoomOut)
def update_room(
    room_id: int,
    payload: RoomUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_role("hotel_admin", "system_admin")),
):
    room = db.query(Room).filter(Room.room_id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    hotel = db.query(Hotel).filter(Hotel.hotel_id == room.hotel_id).first()
    if user.role != "system_admin" and hotel.managed_by != user.user_id:
        raise HTTPException(status_code=403, detail="Not your hotel")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(room, k, v)
    db.commit()
    db.refresh(room)
    return room


@router.delete("/{room_id}")
def delete_room(
    room_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_role("hotel_admin", "system_admin")),
):
    room = db.query(Room).filter(Room.room_id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    hotel = db.query(Hotel).filter(Hotel.hotel_id == room.hotel_id).first()
    if user.role != "system_admin" and hotel.managed_by != user.user_id:
        raise HTTPException(status_code=403, detail="Not your hotel")
    db.delete(room)
    db.commit()
    return {"deleted": True}
