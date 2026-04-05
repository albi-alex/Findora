from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from database import get_db, Notification, helper
from models import NotificationResponse
from dependencies import get_current_user

router = APIRouter()

@router.get("/", response_model=List[NotificationResponse])
def get_my_notifications(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    notifications = db.query(Notification).filter(Notification.user_id == current_user["id"]).order_by(Notification.timestamp.desc()).limit(100).all()
    return notifications

@router.put("/{notif_id}/read")
def mark_read(notif_id: str, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    notif = db.query(Notification).filter(Notification.id == notif_id).first()
    if notif:
        notif.read_status = True
        db.commit()
    return {"message": "Notification marked as read"}
