import io
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from database import get_db
from etl.pipeline import run_pipeline

router = APIRouter(prefix="/etl", tags=["ETL"])

UPLOAD_DIR = Path(__file__).parent.parent / "uploads"
SAMPLE_PATH = Path(__file__).parent.parent / "sample_feedback.csv"


@router.post("/upload")
async def upload_and_run(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    filename = file.filename or "upload"
    ext = Path(filename).suffix.lower()
    if ext not in {'.csv', '.xlsx', '.xls'}:
        raise HTTPException(
            status_code=400,
            detail="Only .csv and .xlsx/.xls files are supported.",
        )

    UPLOAD_DIR.mkdir(exist_ok=True)
    file_path = UPLOAD_DIR / filename
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)

    try:
        stats = run_pipeline(str(file_path), db, filename)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"ETL pipeline error: {exc}")

    return {
        "filename": filename,
        "status": "success",
        "message": f"Processed {stats['loaded']} records successfully.",
        "stats": stats,
    }


@router.get("/sample-download")
def download_sample():
    if not SAMPLE_PATH.exists():
        raise HTTPException(status_code=404, detail="Sample file not found.")
    with open(SAMPLE_PATH, "r", encoding="utf-8") as f:
        content = f.read()
    return StreamingResponse(
        io.BytesIO(content.encode("utf-8")),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=sample_feedback.csv"},
    )
