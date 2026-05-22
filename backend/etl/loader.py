from datetime import datetime
import pandas as pd
from sqlalchemy.orm import Session
from models import AnalyticsFeedback


def load(df: pd.DataFrame, db: Session, source_file: str) -> int:
    imported_at = datetime.now()
    records = []
    for _, row in df.iterrows():
        submitted = row['submitted_at']
        if hasattr(submitted, 'to_pydatetime'):
            submitted = submitted.to_pydatetime()
        comments = str(row['comments']).strip() if row['comments'] else None
        records.append(
            AnalyticsFeedback(
                participant_name=str(row['participant_name']),
                program_name=str(row['program_name']),
                rating=int(row['rating']),
                comments=comments if comments else None,
                submitted_at=submitted,
                source_file=source_file,
                imported_at=imported_at,
            )
        )
    db.add_all(records)
    db.commit()
    return len(records)
