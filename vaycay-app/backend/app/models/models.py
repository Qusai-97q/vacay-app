"""
SQLAlchemy models for the Vaycay system.
Matches the ERD in SRS_YAZAN.pdf Appendix B Figure 1.
"""
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Text, DateTime, Date, Numeric, ForeignKey
)
from sqlalchemy.orm import relationship

from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    password = Column(String(255), nullable=False)
    phone = Column(String(20), nullable=True)
    role = Column(String(20), nullable=False, default="guest")  # guest | hotel_admin | system_admin
    created_at = Column(DateTime, default=datetime.utcnow)

    hotels = relationship("Hotel", back_populates="manager", foreign_keys="Hotel.managed_by")
    bookings = relationship("Booking", back_populates="user", foreign_keys="Booking.user_id")
    reviews = relationship("Review", back_populates="user", foreign_keys="Review.user_id")
    admin_logs = relationship("AdminLog", back_populates="admin", foreign_keys="AdminLog.admin_id")


class Hotel(Base):
    __tablename__ = "hotels"

    hotel_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    managed_by = Column(Integer, ForeignKey("users.user_id"), nullable=True)
    name = Column(String(100), nullable=False)
    address = Column(String(255), nullable=True)
    city = Column(String(50), nullable=True)
    country = Column(String(50), nullable=True)
    star_rating = Column(Integer, default=4)
    description = Column(Text, nullable=True)
    image_url = Column(String(500), nullable=True)
    status = Column(String(20), default="pending")  # pending | active | suspended | rejected
    created_at = Column(DateTime, default=datetime.utcnow)

    manager = relationship("User", back_populates="hotels", foreign_keys=[managed_by])
    rooms = relationship("Room", back_populates="hotel", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="hotel", cascade="all, delete-orphan")


class Room(Base):
    __tablename__ = "rooms"

    room_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    hotel_id = Column(Integer, ForeignKey("hotels.hotel_id"), nullable=False)
    room_number = Column(String(20), nullable=True)
    type = Column(String(50), nullable=False)
    bed_type = Column(String(50), nullable=True)
    price_per_night = Column(Numeric(10, 2), nullable=False)
    capacity = Column(Integer, default=2)
    size_sqm = Column(Integer, nullable=True)
    status = Column(String(20), default="active")  # active | inactive
    amenities = Column(Text, nullable=True)  # comma-separated: "wifi,pool,breakfast"
    image_url = Column(String(500), nullable=True)

    hotel = relationship("Hotel", back_populates="rooms")
    bookings = relationship("Booking", back_populates="room")


class Booking(Base):
    __tablename__ = "bookings"

    booking_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.user_id"), nullable=False)
    room_id = Column(Integer, ForeignKey("rooms.room_id"), nullable=False)
    check_in = Column(Date, nullable=False)
    check_out = Column(Date, nullable=False)
    guests = Column(Integer, default=1)
    total_price = Column(Numeric(10, 2), nullable=False)
    status = Column(String(20), default="pending")  # pending | confirmed | cancelled | completed
    ref_number = Column(String(50), unique=True, nullable=False, index=True)
    special_requests = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="bookings", foreign_keys=[user_id])
    room = relationship("Room", back_populates="bookings")
    payment = relationship("Payment", back_populates="booking", uselist=False, cascade="all, delete-orphan")


class Payment(Base):
    __tablename__ = "payments"

    payment_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    booking_id = Column(Integer, ForeignKey("bookings.booking_id"), nullable=False, unique=True)
    amount = Column(Numeric(10, 2), nullable=False)
    method = Column(String(50), default="card")
    paid_at = Column(DateTime, default=datetime.utcnow)
    status = Column(String(20), default="completed")  # pending | completed | failed | refunded

    booking = relationship("Booking", back_populates="payment")


class Review(Base):
    __tablename__ = "reviews"

    review_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.user_id"), nullable=False)
    hotel_id = Column(Integer, ForeignKey("hotels.hotel_id"), nullable=False)
    rating = Column(Integer, nullable=False)  # 1-5
    comment = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="reviews", foreign_keys=[user_id])
    hotel = relationship("Hotel", back_populates="reviews")


class AdminLog(Base):
    __tablename__ = "admin_logs"

    log_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    admin_id = Column(Integer, ForeignKey("users.user_id"), nullable=False)
    action = Column(String(100), nullable=False)
    target_type = Column(String(50), nullable=True)
    target_id = Column(Integer, nullable=True)
    logged_at = Column(DateTime, default=datetime.utcnow)

    admin = relationship("User", back_populates="admin_logs", foreign_keys=[admin_id])
