import io
import csv

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy import func, text
from sqlalchemy.orm import Session

from database import get_db
from models import AnalyticsFeedback

router = APIRouter(prefix="/analytics", tags=["Analytics"])

RATING_LABELS = {1: "Poor", 2: "Fair", 3: "Good", 4: "Very Good", 5: "Excellent"}


@router.get("/summary")
def get_summary(db: Session = Depends(get_db)):
    total = db.query(func.count(AnalyticsFeedback.id)).scalar() or 0
    avg = db.query(func.avg(AnalyticsFeedback.rating)).scalar()

    dist_rows = (
        db.query(AnalyticsFeedback.rating, func.count(AnalyticsFeedback.id))
        .group_by(AnalyticsFeedback.rating)
        .order_by(AnalyticsFeedback.rating)
        .all()
    )
    rating_distribution = [
        {
            "rating": r,
            "count": c,
            "label": RATING_LABELS.get(r, str(r)),
            "percentage": round(c / total * 100, 1) if total > 0 else 0,
        }
        for r, c in dist_rows
    ]

    program_rows = (
        db.query(
            AnalyticsFeedback.program_name,
            func.count(AnalyticsFeedback.id),
            func.avg(AnalyticsFeedback.rating),
        )
        .group_by(AnalyticsFeedback.program_name)
        .order_by(func.count(AnalyticsFeedback.id).desc())
        .all()
    )
    program_summary = [
        {"program_name": p, "count": c, "avg_rating": round(float(a), 2)}
        for p, c, a in program_rows
    ]

    monthly_rows = db.execute(
        text(
            "SELECT strftime('%Y-%m', submitted_at) as ym, "
            "COUNT(*) as cnt, ROUND(AVG(rating), 2) as avg_r "
            "FROM analytics_feedback WHERE submitted_at IS NOT NULL "
            "GROUP BY ym ORDER BY ym"
        )
    ).fetchall()
    monthly_trend = [
        {"year_month": ym, "count": cnt, "avg_rating": float(avg_r) if avg_r else 0}
        for ym, cnt, avg_r in monthly_rows
    ]

    source_rows = (
        db.query(
            AnalyticsFeedback.source_file,
            func.count(AnalyticsFeedback.id),
            func.max(AnalyticsFeedback.imported_at),
        )
        .group_by(AnalyticsFeedback.source_file)
        .order_by(func.max(AnalyticsFeedback.imported_at).desc())
        .all()
    )
    source_files = [
        {"filename": s, "count": c, "imported_at": str(i)}
        for s, c, i in source_rows
    ]

    return {
        "total_records": total,
        "average_rating": round(float(avg), 2) if avg else 0.0,
        "rating_distribution": rating_distribution,
        "program_summary": program_summary,
        "monthly_trend": monthly_trend,
        "source_files": source_files,
    }


@router.get("/records")
def get_records(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    total = db.query(func.count(AnalyticsFeedback.id)).scalar() or 0
    records = (
        db.query(AnalyticsFeedback)
        .order_by(AnalyticsFeedback.imported_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return {
        "total": total,
        "records": [
            {
                "id": r.id,
                "participant_name": r.participant_name,
                "program_name": r.program_name,
                "rating": r.rating,
                "comments": r.comments,
                "submitted_at": str(r.submitted_at),
                "source_file": r.source_file,
                "imported_at": str(r.imported_at),
            }
            for r in records
        ],
    }


@router.get("/report/download")
def download_report(db: Session = Depends(get_db)):
    records = (
        db.query(AnalyticsFeedback)
        .order_by(AnalyticsFeedback.submitted_at.desc())
        .all()
    )
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(
        ["ID", "Participant Name", "Program Name", "Rating", "Rating Label",
         "Comments", "Submitted At", "Source File", "Imported At"]
    )
    for r in records:
        writer.writerow([
            r.id, r.participant_name, r.program_name, r.rating,
            RATING_LABELS.get(r.rating, ""),
            r.comments or "", r.submitted_at, r.source_file, r.imported_at,
        ])
    output.seek(0)
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode("utf-8")),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=feedback_analytics_report.csv"},
    )


@router.delete("/records")
def clear_records(db: Session = Depends(get_db)):
    count = db.query(AnalyticsFeedback).count()
    db.query(AnalyticsFeedback).delete()
    db.commit()
    return {"message": f"Cleared {count} analytics records successfully."}
