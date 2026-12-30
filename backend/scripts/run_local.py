"""Starts the backend on port 8001 against the LOCAL test database (Docker, port 27117) instead of the real one.

Run (from the backend folder):   python scripts/run_local.py
First time only:                 docker run -d --name jhs-local-mongo -p 127.0.0.1:27117:27017 mongo:7
                                 python scripts/seed_local_test.py
"""
import os
import sys

os.environ["MONGODB_URL"] = os.environ.get("LOCAL_MONGODB_URL", "mongodb://127.0.0.1:27117/")
os.environ["DATABASE_NAME"] = os.environ.get("LOCAL_DATABASE_NAME", "JHS_local_test")
# local testing must never mail the real HR inbox: HR mails go to the tester's own mailbox instead
os.environ.setdefault("HR_NOTIFICATION_EMAIL", "maaz.quraishi@jhsassociates.in")
os.environ.setdefault("DAILY_REPORT_RECIPIENTS", "maaz.quraishi@jhsassociates.in")   # never the Founder while testing
os.environ.setdefault("DAILY_REPORT_CC", "")   # and nobody in copy
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import uvicorn  # noqa: E402

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="127.0.0.1", port=8001)
