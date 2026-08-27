import sys
import os
import asyncio

# Add backend directory to python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.jobs.ingestion_job import run_fire_data_refresh_cycle

if __name__ == "__main__":
    print("Running manual NASA FIRMS ingestion and AI risk cycle...")
    asyncio.run(run_fire_data_refresh_cycle())
    print("Ingestion cycle finished.")
