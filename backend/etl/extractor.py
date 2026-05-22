from pathlib import Path
import pandas as pd

SUPPORTED_EXTENSIONS = {'.csv', '.xlsx', '.xls'}


def extract(file_path: str) -> pd.DataFrame:
    path = Path(file_path)
    ext = path.suffix.lower()
    if ext not in SUPPORTED_EXTENSIONS:
        raise ValueError(f"Unsupported file type '{ext}'. Use .csv, .xlsx, or .xls.")
    if ext == '.csv':
        df = pd.read_csv(file_path, encoding='utf-8', encoding_errors='replace')
    else:
        df = pd.read_excel(file_path)
    if df.empty:
        raise ValueError("The uploaded file contains no data rows.")
    return df
