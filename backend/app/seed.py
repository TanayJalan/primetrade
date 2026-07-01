"""
Seed Script - Creates an initial admin user for testing.
Run this script after starting the backend to create a default admin account.

Usage: python -m app.seed
"""

from app.database import SessionLocal
from app.models.user import User
from app.models.task import Task  # noqa: F401 - needed for SQLAlchemy relationship resolution
from app.utils.security import hash_password


def seed_admin():
    """Create a default admin user if one doesn't exist."""
    db = SessionLocal()
    try:
        # Check if admin already exists
        existing_admin = db.query(User).filter(User.role == "admin").first()
        if existing_admin:
            print(f"✅ Admin user already exists: {existing_admin.email}")
            return

        # Create default admin user
        admin = User(
            email="admin@primetrade.com",
            name="Admin User",
            hashed_password=hash_password("Admin123"),
            role="admin",
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)

        print("✅ Admin user created successfully!")
        print(f"   Email: admin@primetrade.com")
        print(f"   Password: Admin123")
        print(f"   Role: admin")
        print(f"   ID: {admin.id}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_admin()
