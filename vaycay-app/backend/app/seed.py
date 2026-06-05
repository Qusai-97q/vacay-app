"""Seed the database with demo data matching the Figma designs.

Run with:  python -m app.seed
"""
from datetime import date, datetime, timedelta
from decimal import Decimal

from app.core.database import Base, SessionLocal, engine
from app.core.security import hash_password
from app.models import Booking, Hotel, Payment, Review, Room, User


def run():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(User).first():
            print("DB already seeded — skipping. Delete vaycay.db to re-seed.")
            return

        # --- Users ---
        sys_admin = User(
            name="System Admin", email="admin@vaycay.com",
            password=hash_password("admin123"), role="system_admin", phone="+90 555 000 0001",
        )
        hotel_admin = User(
            name="Hotel Admin", email="hoteladmin@vaycay.com",
            password=hash_password("hotel123"), role="hotel_admin", phone="+90 555 000 0002",
        )
        guest = User(
            name="John Doe", email="john@vaycay.com",
            password=hash_password("guest123"), role="guest", phone="+90 555 000 0003",
        )
        guest2 = User(
            name="Yazan Itani", email="yazan@vaycay.com",
            password=hash_password("guest123"), role="guest", phone="+90 555 000 0004",
        )
        db.add_all([sys_admin, hotel_admin, guest, guest2])
        db.commit()

        # --- Hotels (from Figma) ---
        hotels_data = [
            {
                "name": "Vestay Montaigne",
                "address": "10 Rue Marbeuf, Champs-Elysees",
                "city": "Paris, France",
                "star_rating": 5,
                "description": "Chic apartment-style living just steps from the Champs-Elysees. A sophisticated Parisian hideaway combining Haussmann charm with high-fashion, modern luxury.",
                "image_url": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
                "status": "active",
            },
            {
                "name": "Casadar Guesthouse",
                "address": "Ash Shi'b village",
                "city": "Ash Shi'b, Lebanon",
                "star_rating": 4,
                "description": "Rustic charm in a stone-walled sanctuary nestled in the Lebanese mountains.",
                "image_url": "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800",
                "status": "active",
            },
            {
                "name": "Esprit D'Hotel Panoramico",
                "address": "Lake Iseo",
                "city": "Fonteno, Italy",
                "star_rating": 5,
                "description": "Lakeside luxury with breathtaking Alpine views and panoramic terraces.",
                "image_url": "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800",
                "status": "active",
            },
            {
                "name": "Biwafront Hikone",
                "address": "Lake Biwa shoreline",
                "city": "Shiga, Japan",
                "star_rating": 4,
                "description": "Modern elegance meeting serene waters of Japan's largest lake.",
                "image_url": "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800",
                "status": "active",
            },
            {
                "name": "Lakeview Resort & Spa",
                "address": "Lakefront Drive",
                "city": "Interlaken, Switzerland",
                "star_rating": 5,
                "description": "Mountain views, full spa, family suites overlooking the lake.",
                "image_url": "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800",
                "status": "pending",
            },
        ]
        hotels = []
        for hd in hotels_data:
            h = Hotel(**hd, managed_by=hotel_admin.user_id)
            db.add(h)
            hotels.append(h)
        db.commit()

        # --- Rooms ---
        amenities_full = "WiFi,TV,AC,Parking,Pool,Gym,Breakfast"
        amenities_lite = "WiFi,TV,AC,Breakfast"

        room_specs = {
            hotels[0].hotel_id: [  # Vestay Montaigne
                ("101", "Deluxe City View Room", "King Bed", 254, 2, amenities_full),
                ("102", "King Suite with Balcony", "King Bed", 390, 3, amenities_full),
                ("103", "Double Room", "Twin Bed", 210, 2, amenities_lite),
            ],
            hotels[1].hotel_id: [  # Casadar
                ("201", "Traditional Stone Room", "Queen Bed", 145, 2, amenities_lite),
                ("202", "Mountain Suite", "King Bed", 220, 3, amenities_full),
            ],
            hotels[2].hotel_id: [  # Esprit
                ("301", "Lake View Suite", "King Bed", 210, 2, amenities_full),
                ("302", "Panoramic Terrace Room", "King Bed", 285, 2, amenities_full),
            ],
            hotels[3].hotel_id: [  # Biwafront
                ("401", "Modern Lake Room", "Queen Bed", 185, 2, amenities_full),
                ("402", "Tatami Suite", "Twin Bed", 245, 3, amenities_full),
            ],
            hotels[4].hotel_id: [  # Lakeview (pending)
                ("501", "Spa Suite", "King Bed", 320, 2, amenities_full),
            ],
        }
        for hotel_id, specs in room_specs.items():
            for rn, rtype, bed, price, cap, am in specs:
                db.add(Room(
                    hotel_id=hotel_id, room_number=rn, type=rtype, bed_type=bed,
                    price_per_night=Decimal(str(price)), capacity=cap, amenities=am,
                    status="active",
                ))
        db.commit()

        # --- Sample bookings ---
        rooms = db.query(Room).all()
        sample_bookings = [
            (guest.user_id, rooms[0].room_id, date(2026, 6, 10), date(2026, 6, 15), "confirmed"),
            (guest2.user_id, rooms[3].room_id, date(2026, 7, 1), date(2026, 7, 4), "confirmed"),
            (guest.user_id, rooms[5].room_id, date(2026, 8, 12), date(2026, 8, 14), "pending"),
        ]
        for uid, rid, ci, co, st in sample_bookings:
            r = next(rm for rm in rooms if rm.room_id == rid)
            nights = (co - ci).days
            subtotal = r.price_per_night * nights
            taxes = (subtotal * Decimal("0.10")).quantize(Decimal("0.01"))
            total = (subtotal + taxes).quantize(Decimal("0.01"))
            import secrets as _s
            b = Booking(
                user_id=uid, room_id=rid, check_in=ci, check_out=co,
                total_price=total, status=st,
                ref_number=f"VCY-{_s.token_hex(4).upper()}", guests=2,
            )
            db.add(b)
            db.flush()
            if st == "confirmed":
                db.add(Payment(
                    booking_id=b.booking_id, amount=total, method="visa", status="paid",
                ))
        db.commit()

        # --- Reviews ---
        db.add_all([
            Review(user_id=guest.user_id, hotel_id=hotels[0].hotel_id, rating=5,
                   comment="Incredible Parisian experience, would book again."),
            Review(user_id=guest2.user_id, hotel_id=hotels[3].hotel_id, rating=4,
                   comment="Beautiful lake views and amazing service."),
        ])
        db.commit()

        print("✓ Seeded successfully")
        print("Test logins:")
        print("  Guest:        john@vaycay.com / guest123")
        print("  Hotel Admin:  hoteladmin@vaycay.com / hotel123")
        print("  System Admin: admin@vaycay.com / admin123")

    finally:
        db.close()


if __name__ == "__main__":
    run()
