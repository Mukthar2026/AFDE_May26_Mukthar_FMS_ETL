"""
Screenshot capture script for Feedback Management System Phase 2 submission.
Captures all key pages using Playwright headless Chromium.
"""
import asyncio
import sys
import io
from pathlib import Path

# Force UTF-8 output so any non-ASCII in page text doesn't crash the console
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")

from playwright.async_api import async_playwright  # noqa: E402

BASE_URL   = "http://localhost:3123"
API_URL    = "http://localhost:8123"
SHOTS_DIR  = Path(__file__).parent / "screenshots"
SHOTS_DIR.mkdir(exist_ok=True)
VIEWPORT   = {"width": 1440, "height": 900}
SAMPLE_CSV = str(Path(__file__).parent / "backend" / "sample_feedback.csv")


async def shot(page, name: str, desc: str) -> None:
    path = SHOTS_DIR / f"{name}.png"
    await page.screenshot(path=str(path), full_page=True)
    print(f"  [OK] {name}.png  --  {desc}")


async def main() -> None:
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        ctx     = await browser.new_context(viewport=VIEWPORT)
        page    = await ctx.new_page()

        print("\n=== Feedback Management System - Screenshot Capture ===\n")

        # 1. Dashboard
        print("[1/14] Dashboard")
        await page.goto(f"{BASE_URL}/", wait_until="networkidle")
        await page.wait_for_timeout(1200)
        await shot(page, "01_dashboard", "Dashboard - stats and recent feedback")

        # 2. Submit Feedback (filled form)
        print("[2/14] Submit Feedback - filled form")
        await page.goto(f"{BASE_URL}/submit", wait_until="networkidle")
        await page.wait_for_timeout(800)
        await page.fill("input[name='participant_name']", "Omar Mokdhar")
        await page.fill("input[name='program_name']", "React Development Training")
        await page.click(".rating-btn:nth-child(4)")
        await page.fill(
            "textarea[name='comments']",
            "Excellent hands-on session with real-world examples. "
            "Curriculum was well-structured and the trainer was very knowledgeable.",
        )
        await shot(page, "02_submit_feedback_form", "Submit Feedback - form filled")

        # 3. Submit and show success
        print("[3/14] Submit Feedback - success message")
        await page.click("button[type='submit']")
        await page.wait_for_timeout(1800)
        await shot(page, "03_submit_feedback_success", "Submit Feedback - success alert")

        # 4. All Feedback listing
        print("[4/14] All Feedback list")
        await page.goto(f"{BASE_URL}/feedbacks", wait_until="networkidle")
        await page.wait_for_timeout(1000)
        await shot(page, "04_feedback_list", "All Feedback - table with actions")

        # 5. Search & Filter applied
        print("[5/14] Search and Filter")
        await page.fill("input[placeholder*='Search by name']", "React")
        await page.click("button[type='submit']")
        await page.wait_for_timeout(900)
        await shot(page, "05_search_filter", "Search and Filter - keyword React")

        # 6. Feedback Detail
        print("[6/14] Feedback Detail")
        await page.goto(f"{BASE_URL}/feedbacks/1", wait_until="networkidle")
        await page.wait_for_timeout(800)
        await shot(page, "06_feedback_detail", "Feedback Detail - full entry view")

        # 7. ETL Upload - initial empty state
        print("[7/14] ETL Upload - initial")
        await page.goto(f"{BASE_URL}/etl", wait_until="networkidle")
        await page.wait_for_timeout(800)
        await shot(page, "07_etl_upload_initial", "ETL Pipeline - upload zone empty")

        # 8. ETL Upload - file selected
        print("[8/14] ETL Upload - file selected")
        await page.locator("input[type='file']").set_input_files(SAMPLE_CSV)
        await page.wait_for_timeout(800)
        await shot(page, "08_etl_file_selected", "ETL Pipeline - sample_feedback.csv attached")

        # 9. ETL pipeline result
        print("[9/14] ETL Upload - pipeline running and result")
        await page.click("button[type='submit']")
        await page.wait_for_timeout(4000)
        await shot(page, "09_etl_pipeline_result", "ETL Pipeline - execution result stats")

        # 10. Analytics overview
        print("[10/14] Analytics overview")
        await page.goto(f"{BASE_URL}/analytics", wait_until="networkidle")
        await page.wait_for_timeout(1500)
        await shot(page, "10_analytics_overview", "Analytics - stats cards and rating distribution")

        # 11. Analytics - scrolled to program table
        print("[11/14] Analytics - program summary table")
        await page.evaluate("window.scrollTo(0, document.body.scrollHeight * 0.5)")
        await page.wait_for_timeout(600)
        await shot(page, "11_analytics_programs", "Analytics - program summary table")

        # 12. Analytics - scrolled to bottom (import history)
        print("[12/14] Analytics - import history")
        await page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
        await page.wait_for_timeout(600)
        await shot(page, "12_analytics_import_history", "Analytics - ETL import history")

        # 13. Swagger UI - all endpoints
        print("[13/14] Swagger API Docs")
        await page.goto(f"{API_URL}/docs", wait_until="networkidle")
        await page.wait_for_timeout(2500)
        await shot(page, "13_api_docs_swagger", "Swagger UI - all API endpoints")

        # 14. Swagger - scroll to show ETL / analytics sections
        print("[14/14] Swagger - ETL and Analytics sections")
        await page.evaluate("window.scrollTo(0, document.body.scrollHeight * 0.55)")
        await page.wait_for_timeout(700)
        await shot(page, "14_api_docs_etl_analytics", "Swagger UI - ETL and Analytics section")

        await browser.close()

        shots = sorted(SHOTS_DIR.glob("*.png"))
        print(f"\n{'=' * 55}")
        print(f"  {len(shots)} screenshots saved  -->  {SHOTS_DIR}")
        print(f"{'=' * 55}")
        for s in shots:
            print(f"  {s.name}  ({s.stat().st_size // 1024} KB)")
        print()


if __name__ == "__main__":
    asyncio.run(main())
