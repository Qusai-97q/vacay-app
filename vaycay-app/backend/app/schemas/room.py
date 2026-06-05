from typing import Optional
from pydantic import BaseModel, Field, ConfigDict


class RoomCreate(BaseModel):
    hotel_id: int
    room_number: Optional[str] = None
    type: str
    bed_type: Optional[str] = None
    price_per_night: float = Field(..., gt=0)
    capacity: int = Field(default=2, ge=1)
    size_sqm: Optional[int] = None
    status: str = Field(default="active", pattern="^(active|inactive)$")
    amenities: Optional[str] = None
    image_url: Optional[str] = None


class RoomUpdate(BaseModel):
    room_number: Optional[str] = None
    type: Optional[str] = None
    bed_type: Optional[str] = None
    price_per_night: Optional[float] = Field(default=None, gt=0)
    capacity: Optional[int] = Field(default=None, ge=1)
    size_sqm: Optional[int] = None
    status: Optional[str] = None
    amenities: Optional[str] = None
    image_url: Optional[str] = None


class RoomOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    room_id: int
    hotel_id: int
    room_number: Optional[str] = None
    type: str
    bed_type: Optional[str] = None
    price_per_night: float
    capacity: int
    size_sqm: Optional[int] = None
    status: str
    amenities: Optional[str] = None
    image_url: Optional[str] = None
