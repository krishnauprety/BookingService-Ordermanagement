from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlmodel import Session, text
from config import logger
from database import create_db_and_tables, get_session
from routers import auth_router, services_router, bookings_router, admin_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    logger.info("Database tables created/verified on startup")
    yield


app = FastAPI(
    title="Service Booking & Order Management API",
    description="RESTful API for managing services, bookings, and users.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    logger.error("Unhandled error: %s", exc, exc_info=True)
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})


app.include_router(auth_router)
app.include_router(services_router)
app.include_router(bookings_router)
app.include_router(admin_router)


@app.get("/", tags=["health"])
def health():
    return {"status": "ok"}


@app.get("/health", tags=["health"])
def health_check(session: Session = Depends(get_session)):
    try:
        session.exec(text("SELECT 1"))
        db_status = "ok"
    except Exception as e:
        logger.error("Database health check failed: %s", e)
        db_status = "unreachable"
    return {"status": "ok", "database": db_status}
