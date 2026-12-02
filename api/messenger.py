"""
Facebook Messenger webhook: /api/messenger

GET  Meta's one-time check when the webhook is set up (hub.verify_token must
     match FB_VERIFY_TOKEN; we echo hub.challenge back).
POST Messages from guests. We check Meta's signature, hand each message to
     the worker (api/messenger_worker.py), and answer Meta within its
     5-second limit. The worker writes and sends the reply.
"""
# Vercel loads this file by path, so add its folder for the sibling modules.
import json
import logging
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import PlainTextResponse

import _booking as booking
import _messenger as fb

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("messenger.webhook")

app = FastAPI(title="Casa Alon Messenger webhook")


@app.get("/api/messenger")
@app.get("/messenger")
def verify(request: Request):
    q = request.query_params
    if (q.get("hub.mode") == "subscribe" and fb.VERIFY_TOKEN
            and q.get("hub.verify_token") == fb.VERIFY_TOKEN):
        log.info("Webhook verified by Meta")
        return PlainTextResponse(q.get("hub.challenge", ""))
    if q.get("hub.mode"):
        log.warning("Webhook verification failed: the verify token doesn't match FB_VERIFY_TOKEN"
                    + ("" if fb.VERIFY_TOKEN else " (FB_VERIFY_TOKEN is not set)"))
    raise HTTPException(status_code=403, detail="Verification failed")


@app.post("/api/messenger")
@app.post("/messenger")
async def receive(request: Request):
    raw = await request.body()
    if not fb.valid_meta_signature(raw, request.headers.get("x-hub-signature-256", "")):
        log.warning("Rejected a webhook call: invalid signature"
                    + ("" if fb.APP_SECRET else " (FB_APP_SECRET is not set)"))
        raise HTTPException(status_code=403, detail="Invalid signature")
    try:
        payload = json.loads(raw)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid JSON")

    jobs = fb.jobs_from_webhook(payload)
    entries = payload.get("entry") or []
    if any(e.get("changes") for e in entries) and not any(e.get("messaging") for e in entries):
        log.info("Received a Meta dashboard test (sample event). The connection works; "
                 "send a real message to the Page to test replies.")
    else:
        kinds = sorted({k for e in entries for ev in (e.get("messaging") or []) for k in ev
                        if k in ("message", "postback", "delivery", "read", "reaction")})
        log.info("Webhook: %s event(s) %s, %d message(s) to answer",
                 sum(len(e.get("messaging") or []) for e in entries), kinds, len(jobs))

    base = booking.public_base_url()
    if not base:
        log.error("PUBLIC_BASE_URL is not set, so the worker can't be reached")
    else:
        for job in jobs:
            log.info("Handing message %s from guest %s to the worker", job["mid"][-12:], job["psid"])
            fb.dispatch(job, f"{base}/api/messenger_worker")
    # Always acknowledge a correctly signed delivery: a failure here would make
    # Meta retry, and eventually unsubscribe the app from the Page.
    return PlainTextResponse("EVENT_RECEIVED")
