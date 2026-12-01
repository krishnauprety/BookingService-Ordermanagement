# Service Booking & Order Management — Backend

REST API built with **FastAPI**, **SQLModel**, and **PostgreSQL**.

## Tech Stack

- Python 3.12+, FastAPI, SQLModel
- PostgreSQL
- JWT authentication (PyJWT + Argon2 password hashing)

## Setup

**1. Clone and install dependencies**

```bash
cd backend
python3 -m virtualenv venv
source venv/bin/activate
pip install -r requirements.txt
```

**2. Configure environment**

```bash
cp .env.example .env
```

Edit `.env` and set your `DATABASE_URL` and `SECRET_KEY`.

**3. Run the server**

```bash
cd src
fastapi dev main.py
```

API will be available at `http://localhost:8000`.  
Swagger docs at `http://localhost:8000/docs`.

## API Endpoints

| Module   | Method | Endpoint                          |
| -------- | ------ | --------------------------------- |
| Auth     | POST   | `/api/auth/register`              |
| Auth     | POST   | `/api/auth/login`                 |
| Auth     | GET    | `/api/auth/me`                    |
| Services | GET    | `/api/services`                   |
| Services | GET    | `/api/services/{id}`              |
| Services | POST   | `/api/services` _(admin)_         |
| Services | PATCH  | `/api/services/{id}` _(admin)_    |
| Services | DELETE | `/api/services/{id}` _(admin)_    |
| Bookings | POST   | `/api/bookings`                   |
| Bookings | GET    | `/api/bookings`                   |
| Bookings | GET    | `/api/bookings/{id}`              |
| Bookings | PATCH  | `/api/bookings/{id}/cancel`       |
| Admin    | GET    | `/api/admin/bookings`             |
| Admin    | GET    | `/api/admin/bookings/{id}`        |
| Admin    | PATCH  | `/api/admin/bookings/{id}/status` |
| Admin    | GET    | `/api/admin/users`                |

## Database Schema

![ER Diagram](./database_schema/schema.png)

## Booking Status Flow

```
PENDING → CONFIRMED → IN_PROGRESS → COMPLETED
       ↘           ↘
        CANCELLED   CANCELLED
```

## Environment Variables

| Variable                      | Required | Default       | Description                  |
| ----------------------------- | -------- | ------------- | ---------------------------- |
| `DATABASE_URL`                | Yes      | —             | PostgreSQL connection string |
| `SECRET_KEY`                  | Yes      | —             | JWT signing secret           |
| `ALGORITHM`                   | No       | `HS256`       | JWT algorithm                |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | No       | `60`          | Token expiry                 |
| `APP_ENV`                     | No       | `development` | Environment name             |
