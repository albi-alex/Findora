from fastapi import APIRouter, Depends, HTTPException, Form, UploadFile, File
from sqlalchemy.orm import Session
from typing import List, Optional
import os, shutil

from database import get_db, Claim, Item, helper
from models import ClaimResponse
from dependencies import get_current_user
from ai_service import calculate_similarity

router = APIRouter()
UPLOAD_DIR = "uploads"

@router.post("/", response_model=ClaimResponse)
def create_claim(
    item_id: str = Form(...),
    proof_text: str = Form(...),
    proof_image: Optional[UploadFile] = File(None),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    image_url = None
    if proof_image:
        file_location = f"{UPLOAD_DIR}/claim_{proof_image.filename}"
        with open(file_location, "wb") as buffer:
            shutil.copyfileobj(proof_image.file, buffer)
        image_url = f"/static/claim_{proof_image.filename}"

    target_text = f"{item.name} {item.description}"
    ai_score = calculate_similarity(proof_text, target_text)

    new_claim = Claim(
        item_id=item_id,
        user_id=current_user["id"],
        proof_text=proof_text,
        proof_image=image_url,
        status="pending",
        ai_score=ai_score
    )
    db.add(new_claim)
    db.commit()
    db.refresh(new_claim)

    return new_claim

@router.get("/user/me", response_model=List[ClaimResponse])
def get_my_claims(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    claims = db.query(Claim).filter(Claim.user_id == current_user["id"]).all()
    return claims

@router.get("/item/{item_id}", response_model=List[ClaimResponse])
def get_item_claims(item_id: str, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    claims = db.query(Claim).filter(Claim.item_id == item_id).all()
    return claims
