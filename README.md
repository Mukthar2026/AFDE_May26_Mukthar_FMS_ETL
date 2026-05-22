# Feedback Management System

Full-stack feedback collection and analytics platform.  
**Phase 1:** React + FastAPI + SQLite CRUD  
**Phase 2:** ETL Pipeline with Pandas, Analytics Dashboard, Downloadable Reports

**Stack:** React 18 · FastAPI · SQLite · SQLAlchemy · Pandas

---

## Project Structure

```
feedback-management-system/
|-- backend/
|   |-- main.py           # FastAPI app, CORS, /search, /stats
|   |-- database.py       # SQLAlchemy engine & session
|   |-- models.py         # ORM models: Feedback, AnalyticsFeedback
|   |-- schemas.py        # Pydantic schemas
|   |-- crud.py           # CRUD for feedback table
|   |-- sample_feedback.csv
|   |-- requirements.txt
|   |-- etl/
|   |   |-- extractor.py  # Read CSV/Excel -> DataFrame
|   |   |-- transformer.py# Validate, clean, deduplicate
|   |   |-- loader.py     # Insert into analytics_feedback
|   |   `-- pipeline.py   # Orchestrate E -> T -> L
|   `-- routers/
|       |-- feedback.py   # /feedback CRUD
|       |-- etl.py        # /etl/upload, /etl/sample-download
|       `-- analytics.py  # /analytics/summary, /records, /report/download
|-- frontend/
|   |-- .env              # PORT=3123
|   `-- src/
|       |-- pages/
|       |   |-- Dashboard.jsx
|       |   |-- SubmitFeedback.jsx
|       |   |-- FeedbackList.jsx
|       |   |-- FeedbackDetail.jsx
|       |   |-- ETLUpload.jsx     # Phase 2
|       |   `-- Analytics.jsx     # Phase 2
|       `-- api.js                # feedbackAPI, etlAPI, analyticsAPI
|-- datasets/
|   `-- sample_feedback.csv       # 120 records, 10 programs
|-- screenshots/                  # 14 PNG submission screenshots
|-- reports/
|   `-- Phase2_Submission_Report.md
`-- take_screenshots.py           # Playwright screenshot automation
```

---

## Setup & Run

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8123 --reload
```

| URL | Description |
|---|---|
| http://localhost:8123 | API root |
| http://localhost:8123/docs | Swagger UI |
| http://localhost:8123/redoc | ReDoc |

### Frontend

```bash
cd frontend
npm install
npm start
```

App runs at **http://localhost:3123**

---

## Phase 2 — ETL Workflow

### Pipeline Stages

```
CSV / Excel File
      |
      v
[ EXTRACT ]  etl/extractor.py
  pandas.read_csv() or read_excel()
  Validates file extension (.csv / .xlsx / .xls)
      |
      v
[ TRANSFORM ]  etl/transformer.py
  1. Normalise column names (lowercase + alias map)
  2. Drop rows missing participant_name / program_name / rating
  3. Strip whitespace; title-case names
  4. Fix ratings: clip to 1-5, fill NaN with 3
  5. Parse submitted_at; default missing dates to now()
  6. Remove exact duplicate rows
      |
      v
[ LOAD ]  etl/loader.py
  SQLAlchemy db.add_all() into analytics_feedback table
  Records source_file name + imported_at timestamp
      |
      v
analytics_feedback (SQLite)
      |
      v
/analytics/summary API  ->  React Analytics Dashboard
```

### Column Alias Mapping

| Input Variation | Canonical Name |
|---|---|
| name, participant, attendee | participant_name |
| program, training, course, event | program_name |
| score, stars, rate | rating |
| comment, feedback, review | comments |
| date, submission_date, created_at | submitted_at |

### Trigger via UI

1. Go to http://localhost:3123/etl
2. Drag & drop or click to select a `.csv` / `.xlsx` file
3. Click **Run ETL Pipeline**
4. View extracted / loaded / duplicate stats
5. Click **View Analytics** to see the dashboard

### Trigger via API

```bash
# Upload and run
curl -X POST http://localhost:8123/etl/upload \
     -F "file=@datasets/sample_feedback.csv"

# Download sample dataset
curl http://localhost:8123/etl/sample-download -o sample.csv

# Get analytics summary
curl http://localhost:8123/analytics/summary

# Download analytics report
curl http://localhost:8123/analytics/report/download -o report.csv
```

---

## API Reference

### Phase 1 — Feedback CRUD

| Method | Endpoint | Description |
|---|---|---|
| GET | /feedback/ | List all feedback |
| GET | /feedback/{id} | Get by ID |
| POST | /feedback/ | Submit feedback |
| PUT | /feedback/{id} | Update feedback |
| DELETE | /feedback/{id} | Delete feedback |
| GET | /search | Search by keyword / rating / program |
| GET | /stats | Dashboard stats |

### Phase 2 — ETL & Analytics

| Method | Endpoint | Description |
|---|---|---|
| POST | /etl/upload | Upload file, run pipeline |
| GET | /etl/sample-download | Download sample CSV |
| GET | /analytics/summary | Full analytics summary |
| GET | /analytics/records | Paginated imported records |
| GET | /analytics/report/download | Export analytics as CSV |
| DELETE | /analytics/records | Clear analytics table |

---

## Sample Dataset

`datasets/sample_feedback.csv` — 120 records across 10 programs:

React Development Training · Python for Data Science · Agile Project Management ·
DevOps & CI/CD Workshop · Machine Learning Fundamentals · SQL & Database Design ·
Cloud Computing with AWS · Docker & Kubernetes · Cybersecurity Essentials ·
Leadership & Communication

---

## Database Schema

**feedback** (Phase 1)

| Column | Type |
|---|---|
| feedback_id | INTEGER PK |
| participant_name | VARCHAR(100) |
| program_name | VARCHAR(200) |
| rating | INTEGER (1–5) |
| comments | TEXT |
| submitted_at | DATETIME |

**analytics_feedback** (Phase 2 ETL)

| Column | Type |
|---|---|
| id | INTEGER PK |
| participant_name | VARCHAR(100) |
| program_name | VARCHAR(200) |
| rating | INTEGER (1–5) |
| comments | TEXT |
| submitted_at | DATETIME |
| source_file | VARCHAR(300) |
| imported_at | DATETIME |

---

## Rating Scale

| Rating | Label |
|---|---|
| 1 | Poor |
| 2 | Fair |
| 3 | Good |
| 4 | Very Good |
| 5 | Excellent |
