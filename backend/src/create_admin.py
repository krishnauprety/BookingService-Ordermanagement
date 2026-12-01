"""
Script to create an admin user in the database.
"""

import sys
from sqlmodel import Session, select
from database.postgresql_connection import engine
from database import create_db_and_tables
from models.user import User, UserRole
from auth import hash_password


def create_admin(email: str, username: str, full_name: str, password: str) -> None:
    create_db_and_tables()

    with Session(engine) as session:
        if session.exec(select(User).where(User.email == email)).first():
            print(f"User with email '{email}' already exists.")
            sys.exit(1)
        if session.exec(select(User).where(User.username == username)).first():
            print(f"Username '{username}' is already taken.")
            sys.exit(1)

        admin = User(
            email=email,
            username=username,
            full_name=full_name,
            hashed_password=hash_password(password),
            role=UserRole.ADMIN,
        )
        session.add(admin)
        session.commit()
        session.refresh(admin)
        print(f"Admin user created: {admin.username} ({admin.email})")


if __name__ == "__main__":
    import getpass

    print("=== Create Admin User ===")
    email = input("Email: ").strip()
    username = input("Username: ").strip()
    full_name = input("Full name: ").strip()
    password = getpass.getpass("Password: ")
    confirm = getpass.getpass("Confirm password: ")

    if password != confirm:
        print("Passwords do not match.")
        sys.exit(1)

    create_admin(email, username, full_name, password)
