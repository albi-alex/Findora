from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker
from datetime import datetime
import uuid

SQLALCHEMY_DATABASE_URL = "sqlite:///./findora.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    password = Column(String)
    role = Column(String, default="user")
    flagged = Column(Boolean, default=False)

class Item(Base):
    __tablename__ = "items"
    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    user_id = Column(String, index=True)
    name = Column(String, index=True)
    description = Column(String)
    location = Column(String)
    category = Column(String)
    date = Column(DateTime)
    image = Column(String, nullable=True)
    status = Column(String, default="lost")
    embedding = Column(String, nullable=True)

class Claim(Base):
    __tablename__ = "claims"
    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    item_id = Column(String, index=True)
    user_id = Column(String, index=True)
    proof_text = Column(String)
    proof_image = Column(String, nullable=True)
    status = Column(String, default="pending")
    ai_score = Column(Float, default=0.0)

class Notification(Base):
    __tablename__ = "notifications"
    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    user_id = Column(String, index=True)
    message = Column(String)
    type = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)
    read_status = Column(Boolean, default=False)

class Match(Base):
    __tablename__ = "matches"
    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    lost_item_id = Column(String, index=True)
    found_item_id = Column(String, index=True)
    ai_score = Column(Float)
    timestamp = Column(DateTime, default=datetime.utcnow)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def helper(model_instance):
    """
    Helper function to convert an SQLAlchemy model instance into a dictionary.
    This helps us keep compatibility with the old code that expected MongoDB dictionaries.
    """
    if not model_instance:
        return None
    res = {c.name: getattr(model_instance, c.name) for c in model_instance.__table__.columns}
    # Optional: if you need to deserialize embeddings string back to list, do it here.
    return res
