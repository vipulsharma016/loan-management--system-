from app.database import SessionLocal
from app.models.admin import Admin
from app.utils.security import hash_password


def create_admin():
    db = SessionLocal()

    try:
        email = "admin@example.com"
        password = "admin123"

        existing_admin = (
            db.query(Admin)
            .filter(Admin.email == email)
            .first()
        )

        if existing_admin:
            print("Admin already exists")
            return

        admin = Admin(
            email=email,
            hashed_password=hash_password(password)
        )

        db.add(admin)
        db.commit()
        db.refresh(admin)

        print("Admin created successfully")
        print(f"Admin ID: {admin.id}")
        print(f"Email: {admin.email}")

    finally:
        db.close()


if __name__ == "__main__":
    create_admin()