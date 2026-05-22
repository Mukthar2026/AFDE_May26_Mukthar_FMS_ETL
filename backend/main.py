from fastapi import FastAPI, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
from database import engine, get_db
import models
from routers import feedback as feedback_router
from routers import etl as etl_router
from routers import analytics as analytics_router
from schemas import FeedbackResponse
import crud

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Feedback Management System",
    description="Centralized feedback collection, management, and ETL analytics API",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3123"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(feedback_router.router)
app.include_router(etl_router.router)
app.include_router(analytics_router.router)


@app.get("/")
def root():
    return {"message": "Feedback Management System API v2.0"}


@app.get("/search", response_model=List[FeedbackResponse], tags=["Search"])
def search_feedback(
    keyword: Optional[str] = Query(None, description="Search in name, program, or comments"),
    rating: Optional[int] = Query(None, ge=1, le=5, description="Filter by rating 1-5"),
    program_name: Optional[str] = Query(None, description="Filter by program name"),
    db: Session = Depends(get_db),
):
    return crud.search_feedback(db, keyword=keyword, rating=rating, program_name=program_name)


@app.get("/stats", tags=["Dashboard"])
def get_stats(db: Session = Depends(get_db)):
    return crud.get_stats(db)
