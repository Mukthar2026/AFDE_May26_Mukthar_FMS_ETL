# Feedback Management System — Phase 2 Submission Report

**Submitted by:** Omar Mokdhar  
**Email:** omarmokdhar.a@prodapt.com  
**Date:** 2026-05-21  
**Project:** Feedback Management System with ETL Pipeline  
**Repository path:** `C:/Users/omarmokdhar.a/feedback-management-system/`

---

## 1. Project Overview

This report documents the Phase 2 extension of the Feedback Management System built in Phase 1. Phase 2 introduces a fully functional **ETL (Extract, Transform, Load) Pipeline** that enables bulk import of feedback data from CSV or Excel files, transforms and cleans the data using **Pandas**, loads it into a dedicated analytics table, and exposes analytics insights through a live frontend dashboard.

### Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6, Axios |
| Backend | Python 3.14, FastAPI 0.136 |
| ETL Engine | Pandas 3.0, OpenPyXL |
| Database | SQLite (via SQLAlchemy 2.0) |
| Screenshots | Playwright (Chromium headless) |
| API Testing | Swagger UI (auto-generated) |

---

## 2. Phase 2 Deliverables Checklist

| Requirement | Status | Notes |
|---|---|---|
| Python ETL scripts using Pandas | Done | `backend/etl/` package |
| CSV / Excel input source | Done | `.csv`, `.xlsx`, `.xls` supported |
| Extract stage | Done | `etl/extractor.py` |
| Transform stage | Done | `etl/transformer.py` |
| Load stage | Done | `etl/loader.py` |
| Cleaned data in analytics table | Done | `analytics_feedback` SQLite table |
| Frontend analytics dashboard | Done | `/analytics` page in React |
| Dataset in `datasets/` folder | Done | `datasets/sample_feedback.csv` (120 records) |
| README with ETL workflow | Done | See `README.md` |
| Screenshots of ETL & dashboards | Done | `screenshots/` — 14 PNG files |

---

## 3. Project Structure

```
feedback-management-system/
|
|-- backend/                        # FastAPI backend (Python)
|   |-- main.py                     # App entry, CORS, /search, /stats
|   |-- database.py                 # SQLAlchemy engine & session factory
|   |-- models.py                   # ORM: Feedback + AnalyticsFeedback
|   |-- schemas.py                  # Pydantic request/response schemas
|   |-- crud.py                     # CRUD operations for feedback table
|   |-- sample_feedback.csv         # 120-record sample dataset (backend copy)
|   |-- requirements.txt            # Python dependencies
|   |-- etl/                        # ETL package (Phase 2)
|   |   |-- __init__.py
|   |   |-- extractor.py            # Read CSV / Excel -> DataFrame
|   |   |-- transformer.py         # Clean, validate, deduplicate
|   |   |-- loader.py               # Insert cleaned records into DB
|   |   `-- pipeline.py             # Orchestrate E -> T -> L
|   `-- routers/
|       |-- feedback.py             # CRUD API: /feedback/*
|       |-- etl.py                  # ETL API: /etl/upload, /etl/sample-download
|       `-- analytics.py            # Analytics API: /analytics/*
|
|-- frontend/                       # React frontend
|   |-- .env                        # PORT=3123
|   |-- package.json
|   `-- src/
|       |-- App.js                  # Router + sidebar navigation
|       |-- App.css                 # Global styles
|       |-- api.js                  # Axios clients: feedbackAPI, etlAPI, analyticsAPI
|       `-- pages/
|           |-- Dashboard.jsx       # Stats + recent feedback
|           |-- SubmitFeedback.jsx  # Create / edit feedback form
|           |-- FeedbackList.jsx    # Table with search & filter
|           |-- FeedbackDetail.jsx  # Single entry detail view
|           |-- ETLUpload.jsx       # File upload + pipeline runner (Phase 2)
|           `-- Analytics.jsx       # Charts, program table, trend (Phase 2)
|
|-- datasets/
|   `-- sample_feedback.csv         # 120 records, 10 programs, 25 participants
|
|-- screenshots/                    # 14 PNG screenshots (Phase 2 submission)
|   |-- 01_dashboard.png
|   |-- 02_submit_feedback_form.png
|   |-- 03_submit_feedback_success.png
|   |-- 04_feedback_list.png
|   |-- 05_search_filter.png
|   |-- 06_feedback_detail.png
|   |-- 07_etl_upload_initial.png
|   |-- 08_etl_file_selected.png
|   |-- 09_etl_pipeline_result.png
|   |-- 10_analytics_overview.png
|   |-- 11_analytics_programs.png
|   |-- 12_analytics_import_history.png
|   |-- 13_api_docs_swagger.png
|   `-- 14_api_docs_etl_analytics.png
|
|-- reports/
|   `-- Phase2_Submission_Report.md  # This file
|
|-- README.md                        # Setup guide with ETL workflow
`-- take_screenshots.py              # Playwright screenshot automation
```

---

## 4. ETL Workflow Explanation

### Overview

```
CSV / Excel File
      |
      v
+------------------+
|   EXTRACT        |   etl/extractor.py
|  Read file with  |   pandas.read_csv() / read_excel()
|  Pandas          |   Validate file extension
+------------------+
      |
      v
+------------------+
|   TRANSFORM      |   etl/transformer.py
|  - Normalize col |   Lowercase + alias mapping
|    names         |   (e.g. "name" -> participant_name)
|  - Drop missing  |   dropna() on required columns
|    required rows |
|  - Strip strings |   str.strip(), str.title()
|  - Fix ratings   |   clip(1,5), fillna(3)
|  - Parse dates   |   pd.to_datetime(), fillna(now)
|  - Deduplicate   |   drop_duplicates() on key cols
+------------------+
      |
      v
+------------------+
|   LOAD           |   etl/loader.py
|  Insert records  |   SQLAlchemy db.add_all()
|  into            |   analytics_feedback table
|  analytics_      |   Stores source_file +
|  feedback table  |   imported_at timestamp
+------------------+
      |
      v
 analytics_feedback
    (SQLite table)
      |
      v
+------------------+
|   ANALYTICS API  |   routers/analytics.py
|  /analytics/     |   Summary stats, rating
|  summary         |   distribution, program
|                  |   breakdown, monthly trend
+------------------+
      |
      v
  React Dashboard
  /analytics page
```

### Column Alias Mapping

The transformer automatically maps common column name variations:

| Input Column Name | Mapped To |
|---|---|
| name, participant, student_name, employee_name | participant_name |
| program, training, course, event, training_name | program_name |
| score, stars, rate, satisfaction | rating |
| comment, feedback, review, remarks | comments |
| date, submission_date, submitted_date, created_at | submitted_at |

### Transformation Rules

| Rule | Implementation |
|---|---|
| Missing required fields | `dropna(subset=['participant_name','program_name','rating'])` |
| String normalisation | `.str.strip().str.title()` on name fields |
| Rating out of range | `pd.to_numeric(..., errors='coerce').clip(1,5).fillna(3)` |
| Date parsing | `pd.to_datetime(..., errors='coerce').fillna(pd.Timestamp.now())` |
| Duplicate removal | `drop_duplicates(subset=['participant_name','program_name','rating','comments'])` |

---

## 5. Database Schema

### Table: `feedback` (Phase 1 — manual submissions)

| Column | Type | Notes |
|---|---|---|
| feedback_id | INTEGER | Primary key, auto-increment |
| participant_name | VARCHAR(100) | Required |
| program_name | VARCHAR(200) | Required |
| rating | INTEGER | 1–5, required |
| comments | TEXT | Optional |
| submitted_at | DATETIME | Auto-set on insert |

### Table: `analytics_feedback` (Phase 2 — ETL imports)

| Column | Type | Notes |
|---|---|---|
| id | INTEGER | Primary key, auto-increment |
| participant_name | VARCHAR(100) | From ETL |
| program_name | VARCHAR(200) | From ETL |
| rating | INTEGER | Cleaned & validated |
| comments | TEXT | Optional |
| submitted_at | DATETIME | From source data |
| source_file | VARCHAR(300) | Filename of uploaded file |
| imported_at | DATETIME | ETL run timestamp |

---

## 6. API Reference

### Phase 1 — Feedback CRUD

| Method | Endpoint | Description |
|---|---|---|
| GET | /feedback/ | List all feedback (paginated) |
| GET | /feedback/{id} | Get feedback by ID |
| POST | /feedback/ | Submit new feedback |
| PUT | /feedback/{id} | Update feedback |
| DELETE | /feedback/{id} | Delete feedback |
| GET | /search | Search by keyword, rating, program |
| GET | /stats | Dashboard statistics |

### Phase 2 — ETL & Analytics

| Method | Endpoint | Description |
|---|---|---|
| POST | /etl/upload | Upload CSV/Excel and run ETL pipeline |
| GET | /etl/sample-download | Download sample_feedback.csv |
| GET | /analytics/summary | Full analytics: stats, distribution, trend |
| GET | /analytics/records | Paginated list of imported records |
| GET | /analytics/report/download | Download analytics as CSV report |
| DELETE | /analytics/records | Clear all analytics records |

---

## 7. Sample Dataset

**File:** `datasets/sample_feedback.csv`  
**Records:** 120  
**Programs:** 10  
**Participants:** 25 unique names  
**Date range:** 2025-01-10 to 2025-05-11  

### Programs Covered

| # | Program Name |
|---|---|
| 1 | React Development Training |
| 2 | Python for Data Science |
| 3 | Agile Project Management |
| 4 | DevOps & CI/CD Workshop |
| 5 | Machine Learning Fundamentals |
| 6 | SQL & Database Design |
| 7 | Cloud Computing with AWS |
| 8 | Docker & Kubernetes |
| 9 | Cybersecurity Essentials |
| 10 | Leadership & Communication |

### Rating Distribution (Sample Dataset)

| Rating | Label | Count | % |
|---|---|---|---|
| 5 | Excellent | 42 | 35.0% |
| 4 | Very Good | 40 | 33.3% |
| 3 | Good | 20 | 16.7% |
| 2 | Fair | 11 | 9.2% |
| 1 | Poor | 7 | 5.8% |
| **Total** | | **120** | **100%** |

**Overall Average Rating: 3.83 / 5**

---

## 8. Screenshots Index

All screenshots are saved to `screenshots/` and captured via Playwright headless Chromium at 1440x900 resolution.

| File | Description |
|---|---|
| 01_dashboard.png | Dashboard page — stats cards and recent feedback table |
| 02_submit_feedback_form.png | Submit Feedback — form filled with data |
| 03_submit_feedback_success.png | Submit Feedback — success confirmation |
| 04_feedback_list.png | All Feedback — listing with View/Edit/Delete actions |
| 05_search_filter.png | Search and Filter — keyword "React" applied |
| 06_feedback_detail.png | Feedback Detail — full entry with star rating |
| 07_etl_upload_initial.png | ETL Pipeline — drag-and-drop zone (empty) |
| 08_etl_file_selected.png | ETL Pipeline — sample_feedback.csv selected |
| 09_etl_pipeline_result.png | ETL Pipeline — execution result (120 records loaded) |
| 10_analytics_overview.png | Analytics — summary stats, rating distribution bars |
| 11_analytics_programs.png | Analytics — program summary table with avg ratings |
| 12_analytics_import_history.png | Analytics — ETL import history section |
| 13_api_docs_swagger.png | Swagger UI — all 13 API endpoints |
| 14_api_docs_etl_analytics.png | Swagger UI — ETL and Analytics section expanded |

---

## 9. How to Run

### Backend

```bash
cd feedback-management-system/backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8123 --reload
```

- API Root:    http://localhost:8123
- Swagger Docs: http://localhost:8123/docs

### Frontend

```bash
cd feedback-management-system/frontend
npm install
npm start
```

- Application: http://localhost:3123

### Run ETL Pipeline (via UI)

1. Open http://localhost:3123/etl
2. Click the upload zone and select `datasets/sample_feedback.csv`
3. Click **Run ETL Pipeline**
4. View results on http://localhost:3123/analytics

### Run ETL Pipeline (via API)

```bash
curl -X POST http://localhost:8123/etl/upload \
     -F "file=@datasets/sample_feedback.csv"
```

---

## 10. GitHub Commit Guidelines

Participants must commit daily. Suggested commit message format:

```
feat(phase2): add ETL extractor and transformer modules
feat(phase2): implement loader and pipeline orchestrator
feat(phase2): add /etl/upload and /analytics/summary endpoints
feat(frontend): add ETLUpload and Analytics pages
docs: update README with ETL workflow and Phase 2 setup
data: add 120-record sample dataset to datasets/
```

---

*Report generated: 2026-05-21 | Feedback Management System v2.0.0*
