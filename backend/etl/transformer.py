from typing import Tuple
import pandas as pd

COLUMN_MAP = {
    'name': 'participant_name',
    'participant': 'participant_name',
    'student_name': 'participant_name',
    'employee_name': 'participant_name',
    'attendee': 'participant_name',
    'program': 'program_name',
    'training': 'program_name',
    'training_name': 'program_name',
    'course': 'program_name',
    'course_name': 'program_name',
    'event': 'program_name',
    'event_name': 'program_name',
    'score': 'rating',
    'stars': 'rating',
    'rate': 'rating',
    'satisfaction': 'rating',
    'comment': 'comments',
    'feedback': 'comments',
    'review': 'comments',
    'remarks': 'comments',
    'date': 'submitted_at',
    'submission_date': 'submitted_at',
    'submitted_date': 'submitted_at',
    'created_at': 'submitted_at',
    'timestamp': 'submitted_at',
}


def transform(df: pd.DataFrame) -> Tuple[pd.DataFrame, dict]:
    stats = {
        'original_count': len(df),
        'duplicates_removed': 0,
        'invalid_ratings_fixed': 0,
        'missing_fields_dropped': 0,
        'final_count': 0,
    }

    df = df.copy()
    df.columns = [str(c).lower().strip().replace(' ', '_') for c in df.columns]

    for alias, canonical in COLUMN_MAP.items():
        if alias in df.columns and canonical not in df.columns:
            df.rename(columns={alias: canonical}, inplace=True)

    before = len(df)
    df = df.dropna(subset=['participant_name', 'program_name', 'rating'])
    df = df[df['participant_name'].astype(str).str.strip() != '']
    df = df[df['program_name'].astype(str).str.strip() != '']
    stats['missing_fields_dropped'] = before - len(df)

    df['participant_name'] = df['participant_name'].astype(str).str.strip().str.title()
    df['program_name'] = df['program_name'].astype(str).str.strip()

    if 'comments' not in df.columns:
        df['comments'] = ''
    df['comments'] = (
        df['comments'].astype(str).str.strip()
        .replace({'nan': '', 'None': '', 'NaN': ''})
    )

    df['rating'] = pd.to_numeric(df['rating'], errors='coerce')
    invalid_mask = df['rating'].isna() | (df['rating'] < 1) | (df['rating'] > 5)
    stats['invalid_ratings_fixed'] = int(invalid_mask.sum())
    df['rating'] = df['rating'].fillna(3).clip(1, 5).astype(int)

    if 'submitted_at' in df.columns:
        df['submitted_at'] = pd.to_datetime(df['submitted_at'], errors='coerce')
        df['submitted_at'] = df['submitted_at'].fillna(pd.Timestamp.now())
    else:
        df['submitted_at'] = pd.Timestamp.now()

    before = len(df)
    df = df.drop_duplicates(
        subset=['participant_name', 'program_name', 'rating', 'comments']
    )
    stats['duplicates_removed'] = before - len(df)

    df = df.reset_index(drop=True)
    stats['final_count'] = len(df)

    return df[['participant_name', 'program_name', 'rating', 'comments', 'submitted_at']], stats
