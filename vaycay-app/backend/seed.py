"""Seed the database with Vaycay sample data (matches the Figma mockups)."""
from datetime import datetime, date, timedelta
from decimal import Decimal
import secrets

from app.core.database import Base, engine, SessionLocal
from app.core.security import hash_password
from app.models import User, Hotel, Room, Booking, Payment, Review

Base.metadata.create_all(bind=engine)


def seed():
    db = SessionLocal()

    if db.query(User).first():
        print("Database already seeded. Delete vaycay.db to re-seed.")
        db.close()
        return

    print("Seeding users...")
    sys_admin = User(
        name="System Admin", email="admin@vaycay.com",
        password=hash_password("admin123"), phone="+90 555 100 0000",
        role="system_admin",
    )
    hotel_admin = User(
        name="Mustafa Güven", email="mustafa@vaycay.com",
        password=hash_password("hotel123"), phone="+90 555 200 0000",
        role="hotel_admin",
    )
    hotel_admin2 = User(
        name="Sophie Laurent", email="sophie@vaycay.com",
        password=hash_password("hotel123"), phone="+33 1 53 57 30 00",
        role="hotel_admin",
    )
    guest1 = User(
        name="John Doe", email="john@email.com",
        password=hash_password("guest123"), phone="+90 555 000 0000",
        role="guest",
    )
    guest2 = User(
        name="Amira Haddad", email="amira@email.com",
        password=hash_password("guest123"), phone="+961 1 234 567",
        role="guest",
    )
    guest3 = User(
        name="Daniel Park", email="daniel@email.com",
        password=hash_password("guest123"), phone="+82 10 1234 5678",
        role="guest",
    )
    db.add_all([sys_admin, hotel_admin, hotel_admin2, guest1, guest2, guest3])
    db.commit()
    for u in [sys_admin, hotel_admin, hotel_admin2, guest1, guest2, guest3]:
        db.refresh(u)

    print("Seeding hotels...")
    hotels_data = [
        dict(
            managed_by=hotel_admin2.user_id,
            name="Vestay Montaigne", city="Paris", country="France",
            address="10 Rue Marbeuf, 75008 Champs-Elysees",
            star_rating=5, status="active",
            description="Chic apartment-style living just steps from the Champs-Elysees. A sophisticated Parisian hideaway combining Haussmann charm with high-fashion, modern luxury.",
            image_url="https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800",
        ),
        dict(
            managed_by=hotel_admin.user_id,
            name="Esprit D'Hotel Panoramico", city="Fonteno", country="Italy",
            address="Via del Lago 22, Fonteno BG",
            star_rating=5, status="active",
            description="Lakeside luxury with breathtaking Alpine views. Wake up to mist over the water and dine under the stars.",
            image_url="https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800",
        ),
        dict(
            managed_by=hotel_admin.user_id,
            name="Biwafront Hikone", city="Shiga", country="Japan",
            address="3-1 Hikone Castle Rd, Shiga",
            star_rating=4, status="active",
            description="Modern elegance meeting serene waters of Lake Biwa. Traditional Japanese hospitality with contemporary design.",
            image_url="https://images.unsplash.com/photo-1494526585095-c41746248156?q=80&w=1200&auto=format&fit=crop",
        ),
        dict(
            managed_by=hotel_admin.user_id,
            name="Casadar Guesthouse", city="Ash Shi'b", country="Lebanon",
            address="Cedar Valley Rd, Mount Lebanon",
            star_rating=4, status="active",
            description="Rustic charm in a stone-walled sanctuary. Family-run guesthouse with garden-to-table dining and mountain hikes.",
            image_url="https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800",
        ),
        dict(
            managed_by=hotel_admin.user_id,
            name="Lakeview Resort & Spa", city="Interlaken", country="Switzerland",
            address="Lake Thun, 3800 Interlaken",
            star_rating=5, status="pending",
            description="A modern luxury hotel offering comfortable rooms, sea views, and premium services for both business and leisure travelers.",
            image_url="https://images.unsplash.com/photo-1455587734955-081b22074882?w=800",
        ),
    ]
    hotels = []
    for h in hotels_data:
        hotel = Hotel(**h)
        db.add(hotel)
        hotels.append(hotel)
    db.commit()
    for h in hotels:
        db.refresh(h)

    print("Seeding rooms...")
    # Vestay Montaigne (hotel 0)
    rooms = [
        Room(hotel_id=hotels[0].hotel_id, room_number="101", type="Deluxe City View Room",
             bed_type="King Bed", price_per_night=Decimal("254.00"), capacity=2, size_sqm=40,
             status="active", amenities="wifi,breakfast,pool,gym,parking,toiletries",
             image_url="https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=600"),
        Room(hotel_id=hotels[0].hotel_id, room_number="201", type="King Suite with Balcony",
             bed_type="King Bed", price_per_night=Decimal("390.00"), capacity=3, size_sqm=65,
             status="active", amenities="wifi,breakfast,pool,gym,parking,toiletries,balcony",
             image_url="https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600"),
        # Esprit (hotel 1)
        Room(hotel_id=hotels[1].hotel_id, room_number="L01", type="Lake View Double",
             bed_type="Queen Bed", price_per_night=Decimal("210.00"), capacity=2, size_sqm=35,
             status="active", amenities="wifi,breakfast,pool,parking",
             image_url="https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600"),
        Room(hotel_id=hotels[1].hotel_id, room_number="L02", type="Panoramic Suite",
             bed_type="King Bed", price_per_night=Decimal("420.00"), capacity=4, size_sqm=80,
             status="active", amenities="wifi,breakfast,pool,parking,gym,balcony",
             image_url="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600"),
        # Biwafront (hotel 2)
        Room(hotel_id=hotels[2].hotel_id, room_number="301", type="Tatami Room",
             bed_type="Futon", price_per_night=Decimal("185.00"), capacity=2, size_sqm=28,
             status="active", amenities="wifi,breakfast,toiletries",
             image_url="https://images.unsplash.com/photo-1540541338287-41700207dee6?w=600"),
        Room(hotel_id=hotels[2].hotel_id, room_number="302", type="Lake Suite",
             bed_type="King Bed", price_per_night=Decimal("280.00"), capacity=3, size_sqm=50,
             status="active", amenities="wifi,breakfast,pool,toiletries",
             image_url="https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600"),
        # Casadar (hotel 3)
        Room(hotel_id=hotels[3].hotel_id, room_number="C01", type="Garden Room",
             bed_type="Queen Bed", price_per_night=Decimal("145.00"), capacity=2, size_sqm=25,
             status="active", amenities="wifi,breakfast,parking",
             image_url="https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600"),
        Room(hotel_id=hotels[3].hotel_id, room_number="C02", type="Stone Suite",
             bed_type="King Bed", price_per_night=Decimal("220.00"), capacity=3, size_sqm=45,
             status="active", amenities="wifi,breakfast,parking,toiletries",
             image_url="https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=600"),
    ]
    for r in rooms:
        db.add(r)
    db.commit()
    for r in rooms:
        db.refresh(r)

    print("Seeding bookings...")
    today = date.today()
    bookings_data = [
        # John's upcoming bookings
        Booking(user_id=guest1.user_id, room_id=rooms[0].room_id,
                check_in=today + timedelta(days=30), check_out=today + timedelta(days=35),
                guests=2, total_price=Decimal("1397.00"), status="confirmed",
                ref_number="VCY-2026-8842"),
        Booking(user_id=guest1.user_id, room_id=rooms[2].room_id,
                check_in=today + timedelta(days=83), check_out=today + timedelta(days=86),
                guests=2, total_price=Decimal("693.00"), status="confirmed",
                ref_number="VCY-2026-9201"),
        # Amira's bookings
        Booking(user_id=guest2.user_id, room_id=rooms[6].room_id,
                check_in=today - timedelta(days=10), check_out=today - timedelta(days=7),
                guests=1, total_price=Decimal("478.50"), status="completed",
                ref_number="VCY-2026-4817"),
        # Daniel's confirmed booking
        Booking(user_id=guest3.user_id, room_id=rooms[0].room_id,
                check_in=today + timedelta(days=60), check_out=today + timedelta(days=65),
                guests=2, total_price=Decimal("1397.00"), status="confirmed",
                ref_number="VCY-2026-4821"),
    ]
    for b in bookings_data:
        db.add(b)
    db.commit()
    for b in bookings_data:
        db.refresh(b)

    print("Seeding payments...")
    for b in bookings_data:
        if b.status in ("confirmed", "completed"):
            db.add(Payment(booking_id=b.booking_id, amount=b.total_price, method="card", status="completed"))
    db.commit()

    print("Seeding reviews...")
    reviews = [
        Review(user_id=guest2.user_id, hotel_id=hotels[0].hotel_id, rating=5,
               comment="Booked my Paris trip in under 2 minutes! The room was stunning and the service impeccable."),
        Review(user_id=guest1.user_id, hotel_id=hotels[0].hotel_id, rating=5,
               comment="Chic Parisian hideaway. The Champs-Elysees location is unbeatable."),
        Review(user_id=guest3.user_id, hotel_id=hotels[1].hotel_id, rating=5,
               comment="The Alpine views were unreal. Lakeside dining was the highlight of our trip."),
        Review(user_id=guest1.user_id, hotel_id=hotels[2].hotel_id, rating=4,
               comment="Traditional Japanese hospitality at its finest. Quiet, peaceful, perfect."),
        Review(user_id=guest2.user_id, hotel_id=hotels[3].hotel_id, rating=4,
               comment="Such a warm, family-run feel. The garden-to-table dinners were memorable."),
    ]
    for rv in reviews:
        db.add(rv)
    db.commit()

    print()
    print("Database seeded successfully.")
    print("Test accounts:")
    print("  System admin   : admin@vaycay.com   / admin123")
    print("  Hotel admin    : mustafa@vaycay.com / hotel123")
    print("  Hotel admin 2  : sophie@vaycay.com  / hotel123")
    print("  Guest          : john@email.com    / guest123")
    print("  Guest          : amira@email.com   / guest123")
    print("  Guest          : daniel@email.com  / guest123")
    db.close()


if __name__ == "__main__":
    seed()
