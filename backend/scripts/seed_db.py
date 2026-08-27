import sys
import os

# Add backend directory to python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import SessionLocal, Base, engine
from app.models import *
from app.routers.auth import seed_default_users
from app.services.demo_data_service import DemoDataService

def seed():
    print("Initializing tables and seeding demo data...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        users = seed_default_users(db)
        print(f"Default users seeded: {users}")
        incident = DemoDataService.seed_demo_scenario(db)
        print(f"Demo scenario seeded: {incident.incident_code} (Risk: {incident.risk_score}/100)")
    finally:
        db.close()
    print("Database seeding completed.")

if __name__ == "__main__":
    seed()
