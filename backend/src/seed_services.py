"""
Seed the database with sample services.
Run from inside the src/ directory:
    python seed_services.py
"""
from sqlmodel import Session, select
from database.postgresql_connection import engine
from database import create_db_and_tables
from models.service import Service

SERVICES = [
    {
        "name": "Full Body Massage",
        "description": "A relaxing full-body massage using hot stone and deep-tissue techniques. Perfect for stress relief.",
        "price": "75.00",
        "duration_minutes": 60,
    },
    {
        "name": "Haircut & Styling",
        "description": "Professional haircut, wash, and styling by an experienced stylist. Includes scalp massage.",
        "price": "45.00",
        "duration_minutes": 45,
    },
    {
        "name": "Facial Treatment",
        "description": "Deep cleansing facial with exfoliation, extraction, and hydrating mask tailored to your skin type.",
        "price": "90.00",
        "duration_minutes": 75,
    },
    {
        "name": "Manicure & Pedicure",
        "description": "Classic nail care package — nail shaping, cuticle care, and polish of your choice for hands and feet.",
        "price": "55.00",
        "duration_minutes": 60,
    },
    {
        "name": "Personal Training Session",
        "description": "One-on-one fitness training session with a certified trainer. Custom workout plan included.",
        "price": "80.00",
        "duration_minutes": 60,
    },
    {
        "name": "Yoga Class",
        "description": "Group or private yoga session for all levels. Focuses on flexibility, balance, and mindfulness.",
        "price": "30.00",
        "duration_minutes": 60,
    },
    {
        "name": "Home Cleaning (Standard)",
        "description": "Professional home cleaning covering living room, kitchen, and bathrooms. Eco-friendly products used.",
        "price": "120.00",
        "duration_minutes": 180,
    },
    {
        "name": "Deep House Cleaning",
        "description": "Thorough whole-home cleaning including inside cabinets, appliances, and windows.",
        "price": "200.00",
        "duration_minutes": 300,
    },
    {
        "name": "Plumbing Inspection",
        "description": "Full plumbing system check with written report and minor leak repair included.",
        "price": "95.00",
        "duration_minutes": 90,
    },
    {
        "name": "Electrical Safety Check",
        "description": "Licensed electrician inspects wiring, panels, and outlets. Certificate issued upon completion.",
        "price": "110.00",
        "duration_minutes": 90,
    },
    {
        "name": "Car Wash & Detailing",
        "description": "Exterior hand wash, interior vacuum, dashboard wipe, and tyre shine. Leave with a showroom finish.",
        "price": "60.00",
        "duration_minutes": 90,
    },
    {
        "name": "Nutritional Consultation",
        "description": "One-hour session with a certified nutritionist. Includes diet analysis and personalised meal plan.",
        "price": "70.00",
        "duration_minutes": 60,
    },
]


def seed():
    # create_db_and_tables()

    with Session(engine) as session:
        existing = session.exec(select(Service)).all()
        if existing:
            print(f"Database already has {len(existing)} service(s). Skipping seed.")
            print("To re-seed, delete existing services first.")
            return

        for data in SERVICES:
            session.add(Service(**data))
        session.commit()
        print(f"Seeded {len(SERVICES)} services successfully.")


if __name__ == "__main__":
    seed()
