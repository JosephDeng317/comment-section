from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
import models, schemas
from database import SessionLocal, engine
from fastapi.middleware.cors import CORSMiddleware
import json
from datetime import datetime


# Create all tables
models.Base.metadata.create_all(bind=engine)

# Create app
app = FastAPI()

# Add CORS middleware to allow frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# get database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# CREATE
@app.post("/Comments/", response_model=schemas.Comment)
def create_Comment(Comment: schemas.CommentCreate, db: Session = Depends(get_db)):
    db_Comment = models.Comment(**Comment.dict())
    db.add(db_Comment)
    db.commit()
    db.refresh(db_Comment)
    return db_Comment

# RESET TO DEFAULT COMMENTS
@app.put("/Comments/reset")
def reset_Comment(db: Session = Depends(get_db)):
    for comment in db.query(models.Comment):
        db.delete(comment) 
    with open("./comments.json", "r", encoding="utf-8") as file:
        data = json.load(file)
        for comment in data["comments"]:
            db_comment = models.Comment(
                id=int(comment["id"]),
                author=comment["author"],
                body_text=comment["text"],
                date=datetime.fromisoformat(comment["date"].replace("Z", "+00:00")),
                likes=comment["likes"],
                image_url=comment["image"],
            )
            db.add(db_comment)

    db.commit()
    return db.query(models.Comment).all()

# READ all Comments
@app.get("/Comments/", response_model=list[schemas.Comment])
def read_Comments(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    Comments = db.query(models.Comment).offset(skip).limit(limit).all()
    return Comments

# READ a single Comment
@app.get("/Comments/{Comment_id}", response_model=schemas.Comment)
def read_Comment(Comment_id: int, db: Session = Depends(get_db)):
    Comment = db.query(models.Comment).filter(models.Comment.id == Comment_id).first()
    if Comment is None:
        raise HTTPException(status_code=404, detail="Comment not found")
    return Comment

# UPDATE
@app.put("/Comments/{Comment_id}", response_model=schemas.Comment)
def update_Comment(Comment_id: int, Comment: schemas.CommentCreate, db: Session = Depends(get_db)):
    db_Comment = db.query(models.Comment).filter(models.Comment.id == Comment_id).first()
    if db_Comment is None:
        raise HTTPException(status_code=404, detail="Comment not found")

    for field, value in Comment.dict().items():
        setattr(db_Comment, field, value)

    db.commit()
    db.refresh(db_Comment)
    return db_Comment

# DELETE
@app.delete("/Comments/{Comment_id}")
def delete_comment(Comment_id: int, db: Session = Depends(get_db)):
    Comment = db.query(models.Comment).filter(models.Comment.id == Comment_id).first()
    if Comment is None:
        raise HTTPException(status_code=404, detail="Comment not found")

    db.delete(Comment)
    db.commit()
    return {"message": "Comment deleted successfully"}
