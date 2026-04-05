from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime
from enum import Enum

class RoleEnum(str, Enum):
    user = "user"
    admin = "admin"

class ItemStatusEnum(str, Enum):
    lost = "lost"
    found = "found"
    claimed = "claimed"

class ClaimStatusEnum(str, Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"

class NotificationTypeEnum(str, Enum):
    match = "match"
    claim = "claim"
    update = "update"

class UserModel(BaseModel):
    name: str = Field(...)
    email: EmailStr = Field(...)
    password: str = Field(...)
    role: RoleEnum = Field(default=RoleEnum.user)
    flagged: bool = Field(default=False)

class UserResponse(BaseModel):
    id: str
    name: str
    email: EmailStr
    role: RoleEnum
    flagged: bool

    class Config:
        from_attributes = True

class ItemModel(BaseModel):
    name: str = Field(...)
    description: str = Field(...)
    category: str = Field(...)
    location: str = Field(...)
    date: datetime = Field(default_factory=datetime.utcnow)
    image: Optional[str] = None
    status: ItemStatusEnum = Field(default=ItemStatusEnum.lost)
    user_id: str = Field(...)

class ItemResponse(ItemModel):
    id: str

    class Config:
        from_attributes = True

class ClaimModel(BaseModel):
    item_id: str = Field(...)
    user_id: str = Field(...)
    proof_text: str = Field(...)
    proof_image: Optional[str] = None
    status: ClaimStatusEnum = Field(default=ClaimStatusEnum.pending)
    ai_score: float = Field(default=0.0)

class ClaimResponse(ClaimModel):
    id: str

    class Config:
        from_attributes = True

class MatchModel(BaseModel):
    lost_item_id: str = Field(...)
    found_item_id: str = Field(...)
    ai_score: float = Field(...)

class MatchResponse(MatchModel):
    id: str

    class Config:
        from_attributes = True

class NotificationModel(BaseModel):
    user_id: str = Field(...)
    message: str = Field(...)
    type: NotificationTypeEnum = Field(default=NotificationTypeEnum.update)
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    read_status: bool = Field(default=False)

class NotificationResponse(NotificationModel):
    id: str

    class Config:
        from_attributes = True
