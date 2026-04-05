from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from routers import auth_router, item_router, claim_router, admin_router, notification_router
import os
from database import engine, Base, SessionLocal, User
from auth import get_password_hash

# Create Database Tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Findora API")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static files for uploads
os.makedirs("uploads", exist_ok=True)
app.mount("/static", StaticFiles(directory="uploads"), name="static")

# Routers
app.include_router(auth_router.router, prefix="/api/auth", tags=["auth"])
app.include_router(item_router.router, prefix="/api/items", tags=["items"])
app.include_router(claim_router.router, prefix="/api/claims", tags=["claims"])
app.include_router(admin_router.router, prefix="/api/admin", tags=["admin"])
app.include_router(notification_router.router, prefix="/api/notifications", tags=["notifications"])

@app.on_event("startup")
def create_default_admin():
    db = SessionLocal()
    try:
        admin = db.query(User).filter(User.email == "admin@college.com").first()
        if not admin:
            default_admin = User(
                name="Admin",
                email="admin@college.com",
                password=get_password_hash("admin123"),
                role="admin",
                flagged=False
            )
            db.add(default_admin)
            db.commit()
            print("Default admin user created")
    finally:
        db.close()

@app.get("/")
def root():
    return {"message": "Welcome to Findora API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
