import asyncio
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger
from app.config import settings
from app.jobs.ingestion_job import run_fire_data_refresh_cycle
from app.core.logging_config import logger

scheduler = AsyncIOScheduler()

def start_scheduler():
    """Start background refresh scheduler for NASA FIRMS polling."""
    if not scheduler.running:
        refresh_minutes = max(1, settings.FIRE_DATA_REFRESH_MINUTES)
        scheduler.add_job(
            run_fire_data_refresh_cycle,
            trigger=IntervalTrigger(minutes=refresh_minutes),
            id="fire_data_refresh_job",
            name="NASA FIRMS Data Refresh & AI Risk Pipeline",
            replace_existing=True
        )
        scheduler.start()
        logger.info(f"Background ingestion scheduler started. Interval: {refresh_minutes} minutes.")

def stop_scheduler():
    """Gracefully stop background scheduler."""
    if scheduler.running:
        scheduler.shutdown(wait=False)
        logger.info("Background ingestion scheduler stopped.")
