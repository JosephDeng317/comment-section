from pydantic import BaseModel


class CommentBase(BaseModel):
    name: str
    description: str = None


class CommentCreate(CommentBase):
    pass


class Comment(CommentBase):
    id: int

    class Config:
        orm_mode = True