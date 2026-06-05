from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models import Review, User, Hotel
from app.schemas import ReviewCreate, ReviewOut

router = APIRouter(prefix="/api/reviews", tags=["reviews"])


@router.get("/hotel/{hotel_id}", response_model=List[ReviewOut])
def list_reviews(hotel_id: int, db: Session = Depends(get_db)):
    rows = (
        db.query(Review, User.name)
        .join(User, User.user_id == Review.user_id)
        .filter(Review.hotel_id == hotel_id)
        .order_by(Review.created_at.desc())
        .all()
    )
    out = []
    for review, user_name in rows:
        data = ReviewOut.model_validate(review).model_dump()
        data["user_name"] = user_name
        out.append(data)
    return out


@router.post("", response_model=ReviewOut)
def create_review(
    payload: ReviewCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    hotel = db.query(Hotel).filter(Hotel.hotel_id == payload.hotel_id).first()
    if not hotel:
        raise HTTPException(status_code=404, detail="Hotel not found")
    review = Review(user_id=user.user_id, **payload.model_dump())
    db.add(review)
    db.commit()
    db.refresh(review)
    data = ReviewOut.model_validate(review).model_dump()
    data["user_name"] = user.name
    return data
