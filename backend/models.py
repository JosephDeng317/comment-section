from sqlalchemy import Column, Integer, String, DateTime
from database import Base

class Comment(Base):
    __tablename__ = "comments"

    id = Column(Integer, primary_key=True, index=True)
    author = Column(String, index=True)
    body_text = Column(String, index=True)
    date = Column(DateTime, index=True)
    likes = Column(Integer, index=True)
    image_url = Column(String, index=True)