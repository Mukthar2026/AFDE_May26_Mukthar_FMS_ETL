from sqlalchemy.orm import Session
from etl.extractor import extract
from etl.transformer import transform
from etl.loader import load


def run_pipeline(file_path: str, db: Session, source_file: str) -> dict:
    df_raw = extract(file_path)
    df_clean, transform_stats = transform(df_raw)
    loaded_count = load(df_clean, db, source_file)
    return {
        'extracted': transform_stats['original_count'],
        'loaded': loaded_count,
        'duplicates_removed': transform_stats['duplicates_removed'],
        'invalid_ratings_fixed': transform_stats['invalid_ratings_fixed'],
        'missing_fields_dropped': transform_stats['missing_fields_dropped'],
    }
