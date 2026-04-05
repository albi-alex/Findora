from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db, Item, Claim, User, Notification, Match, helper
from models import ClaimResponse
from dependencies import get_current_admin
from datetime import datetime

router = APIRouter()

@router.get("/claims", response_model=List[ClaimResponse])
def get_all_claims(current_admin: dict = Depends(get_current_admin), db: Session = Depends(get_db)):
    claims = db.query(Claim).limit(100).all()
    return claims

@router.put("/claims/{claim_id}")
def update_claim_status(claim_id: str, status: str, current_admin: dict = Depends(get_current_admin), db: Session = Depends(get_db)):
    if status not in ["approved", "rejected"]:
        raise HTTPException(status_code=400, detail="Invalid status")

    claim = db.query(Claim).filter(Claim.id == claim_id).first()
    if not claim:
        raise HTTPException(status_code=404, detail="Claim not found")

    claim.status = status
    
    if status == "approved":
        item = db.query(Item).filter(Item.id == claim.item_id).first()
        if item:
            item.status = "claimed"

    notification = Notification(
        user_id=claim.user_id,
        message=f"Your claim for item has been {status}.",
        type="claim"
    )
    db.add(notification)
    db.commit()

    return {"message": f"Claim {status} successfully"}
    
@router.post("/users/{user_id}/flag")
def flag_user(user_id: str, current_admin: dict = Depends(get_current_admin), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if user:
        user.flagged = True
        db.commit()
    return {"message": "User flagged"}

@router.delete("/items/{item_id}")
def delete_item(item_id: str, current_admin: dict = Depends(get_current_admin), db: Session = Depends(get_db)):
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
        
    db.delete(item)
    db.query(Claim).filter(Claim.item_id == item_id).delete()
    db.query(Match).filter((Match.lost_item_id == item_id) | (Match.found_item_id == item_id)).delete()
    db.commit()
    
    return {"message": "Item completely removed"}
