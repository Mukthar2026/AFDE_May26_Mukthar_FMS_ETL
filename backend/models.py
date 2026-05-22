from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from database import Base


class Feedback(Base):
    __tablename__ = "feedback"

    feedback_id = Column(Integer, primary_key=True, index=True)
    participant_name = Column(String(100), nullable=False)
    program_name = Column(String(200), nullable=False)
    rating = Column(Integer, nullable=False)
    comments = Column(Text)
    submitted_at = Column(DateTime(timezone=True), server_default=func.now())


class AnalyticsFeedback(Base):
    __tablename__ = "analytics_feedback"

    id = Column(Integer, primary_key=True, index=True)
    participant_name = Column(String(100))
    program_name = Column(String(200))
    rating = Column(Integer)
    comments = Column(Text)
    submitted_at = Column(DateTime)
    source_file = Column(String(300))
    imported_at = Column(DateTime, default=func.now())
