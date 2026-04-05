from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, Form, UploadFile, File
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import os, shutil

from database import get_db, Item, Match, Notification, helper
from models import ItemResponse
from dependencies import get_current_user
from ai_service import calculate_similarity

router = APIRouter()
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def process_matches(new_item_dict: dict):
    from database import SessionLocal
    background_db = SessionLocal()
    try:
        opposite_status = "found" if new_item_dict["status"] == "lost" else "lost"
        potential_matches = background_db.query(Item).filter(Item.status == opposite_status, Item.category == new_item_dict["category"]).all()
        for item in potential_matches:
            text1 = f"{new_item_dict['name']} {new_item_dict['description']}"
            text2 = f"{item.name} {item.description}"
            score = calculate_similarity(text1, text2)
            
            if score > 40.0:
                lost_item_id = new_item_dict["id"] if new_item_dict["status"] == "lost" else item.id
                found_item_id = new_item_dict["id"] if new_item_dict["status"] == "found" else item.id
                
                new_match = Match(
                    lost_item_id=lost_item_id,
                    found_item_id=found_item_id,
                    ai_score=score
                )
                background_db.add(new_match)
                
                owner_id = new_item_dict["user_id"] if new_item_dict["status"] == "lost" else item.user_id
                notification = Notification(
                    user_id=owner_id,
                    message=f"Potential match found for your item with {score:.1f}% AI score!",
                    type="match"
                )
                background_db.add(notification)
        background_db.commit()
    finally:
        background_db.close()

@router.post("/", response_model=ItemResponse)
def create_item(
    background_tasks: BackgroundTasks,
    name: str = Form(...),
    description: str = Form(...),
    category: str = Form(...),
    location: str = Form(...),
    status: str = Form(...),
    date: str = Form(...),
    image: Optional[UploadFile] = File(None),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    image_url = None
    if image:
        file_location = f"{UPLOAD_DIR}/{image.filename}"
        with open(file_location, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)
        image_url = f"/static/{image.filename}"
        
    parsed_date = datetime.fromisoformat(date) if "T" in date else datetime.utcnow()
    new_item = Item(
        name=name,
        description=description,
        category=category,
        location=location,
        status=status,
        date=parsed_date,
        image=image_url,
        user_id=current_user["id"]
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    
    item_dict = helper(new_item)
    background_tasks.add_task(process_matches, item_dict)
    return item_dict

@router.get("/", response_model=List[ItemResponse])
def get_items(category: Optional[str] = None, location: Optional[str] = None, q: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Item)
    if category:
        query = query.filter(Item.category == category)
    if location:
        query = query.filter(Item.location == location)
    if q:
        query = query.filter(Item.name.ilike(f"%{q}%"))
        
    items = query.order_by(Item.date.desc()).limit(100).all()
    return items

@router.get("/user/me", response_model=List[ItemResponse])
def get_my_items(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    items = db.query(Item).filter(Item.user_id == current_user["id"]).order_by(Item.date.desc()).all()
    return items

@router.get("/{item_id}", response_model=ItemResponse)
def get_item(item_id: str, db: Session = Depends(get_db)):
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return item
