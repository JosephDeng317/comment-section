from pydantic import BaseModel
from datetime import datetime


class CommentBase(BaseModel):
    author: str
    body_text: str = None
    date: datetime
    likes: int = 0
    image_url: str = ""


class CommentCreate(CommentBase):
    pass


class Comment(CommentBase):
    id: int

    class Config:
        orm_mode = True