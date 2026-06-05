from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, ConfigDict


class HotelCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    address: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None
    star_rating: Optional[int] = Field(default=4, ge=1, le=5)
    description: Optional[str] = None
    image_url: Optional[str] = None


class HotelUpdate(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None
    star_rating: Optional[int] = Field(default=None, ge=1, le=5)
    description: Optional[str] = None
    image_url: Optional[str] = None
    status: Optional[str] = None


class HotelOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    hotel_id: int
    managed_by: Optional[int] = None
    name: str
    address: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None
    star_rating: int
    description: Optional[str] = None
    image_url: Optional[str] = None
    status: str
    created_at: datetime
    avg_rating: Optional[float] = None
    review_count: Optional[int] = None
    min_price: Optional[float] = None
