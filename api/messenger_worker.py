"""
Facebook Messenger worker: /api/messenger_worker

Called by our own webhook (api/messenger.py), directly or through Upstash
QStash, once per guest message. Writes the reply with the same bot as the
website chat and Gmail, and sends it through Messenger.

Safe to call more than once for the same message: each message is answered
once, and messages from one guest are answered in order.
"""
import hmac
import json
import logging
import re
import sys
import time
from pathlib import Path

# Vercel loads this file by path, so add its folder for the sibling modules.
sys.path.insert(0, str(Path(__file__).resolve().parent))

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse

import _booking as booking
import _memory as memory
import _messenger as fb
import _rag as rag

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("messenger.worker")

app = FastAPI(title="Casa Alon Messenger worker")

DONE_SECONDS = 2 * 86400
USER_LOCK_SECONDS = 240   # one message at a time per guest
WAIT_FOR_TURN_SECONDS = 120
AI_NOTICE = ("Hi! I'm Ask Alon, Casa Alon's AI assistant. Replies may contain mistakes, and our team "
             "confirms all bookings. Type \"person\" anytime to reach our staff. Privacy: "
             + (booking.public_base_url() or "https://casa-alon.vercel.app") + "/privacy")
SORRY = ("Sorry, I'm having trouble answering right now. A staff member will reply here soon, "
         "or you can call our front desk at " + booking.FRONT_DESK + ".")


def _rate_allow(r, psid: str) -> bool:
    key = f"casaalon:rate:fb:{psid}:3600"
    try:
        count = r.incr(key)
        if count == 1:
            r.expire(key, 3600)
        return count <= fb.PER_USER_PER_HOUR
    except Exception:
        log.exception("Rate limiter error for %s, allowing the message", psid)
        return True


@app.get("/api/messenger_worker")
@app.get("/messenger_worker")
def status():
    """Open in a browser to check the Messenger settings (no secrets are shown)."""
    r = memory._redis()
    return {
        "FB_PAGE_ACCESS_TOKEN set": bool(fb.PAGE_ACCESS_TOKEN),
        "FB_APP_SECRET set": bool(fb.APP_SECRET),
        "FB_VERIFY_TOKEN set": bool(fb.VERIFY_TOKEN),
        "Redis connected": bool(r),
        "QStash queue": "on" if fb.QSTASH_TOKEN else "off (direct hand-off)",
        "worker address": f"{booking.public_base_url() or '(PUBLIC_BASE_URL missing)'}/api/messenger_worker",
    }


@app.post("/api/messenger_worker")
@app.post("/messenger_worker")
async def work(request: Request):
    if not fb.configured():
        log.error("Messenger is not set up: check FB_PAGE_ACCESS_TOKEN, FB_APP_SECRET and FB_VERIFY_TOKEN")
        raise HTTPException(status_code=503, detail="Messenger is not set up")
    try:
        job = json.loads(await request.body())
        psid, mid, text = str(job["psid"]), str(job["mid"]), str(job["text"])
    except (ValueError, KeyError, TypeError):
        raise HTTPException(status_code=400, detail="Invalid job")
    if not hmac.compare_digest(request.headers.get("x-worker-key", ""), fb.worker_key(mid)):
        log.warning("Rejected a worker call with the wrong key")
        raise HTTPException(status_code=401, detail="Wrong key")
    if not (fb.PSID_PATTERN.match(psid) and fb.MID_PATTERN.match(mid)):
        raise HTTPException(status_code=400, detail="Invalid ids")

    r = memory._redis()
    if not r:
        log.error("Redis is not connected, so Messenger can't run")
        raise HTTPException(status_code=503, detail="Redis is required for Messenger")
    log.info("Worker started for message %s from guest %s", mid[-12:], psid)

    done_key = f"casaalon:fb_done:{mid}"
    if r.get(done_key):
        log.info("Message %s was already answered, skipping", mid[-12:])
        return {"status": "already answered"}
    # Claim this message, so a retry or a second delivery doesn't answer it twice.
    if not r.set(f"casaalon:fb_busy:{mid}", "1", nx=True, ex=USER_LOCK_SECONDS):
        return {"status": "already in progress"}

    # Answer one guest's messages in order.
    user_lock = f"casaalon:fb_user:{psid}"
    waited = 0.0
    while not r.set(user_lock, mid, nx=True, ex=USER_LOCK_SECONDS):
        if waited >= WAIT_FOR_TURN_SECONDS:
            r.delete(f"casaalon:fb_busy:{mid}")
            return JSONResponse({"status": "busy, retry"}, status_code=503)
        time.sleep(1.5)
        waited += 1.5

    try:
        if fb.is_paused(psid):
            log.info("Not replying to %s: the bot is paused in this conversation (staff took over "
                     "or it was handed off). It resumes after %s hours.", psid, fb.STAFF_PAUSE_HOURS)
            r.set(done_key, "paused", ex=DONE_SECONDS)
            return {"status": "paused: staff are handling this conversation"}
        if not _rate_allow(r, psid):
            log.warning("Not replying to %s: over %s messages this hour", psid, fb.PER_USER_PER_HOUR)
            r.set(done_key, "rate limited", ex=DONE_SECONDS)
            return {"status": "rate limited"}

        thread = f"facebook:{psid}"
        fb.typing(psid)
        name = fb.guest_name(psid)
        question = f"[Messenger message from {name or 'a guest'}]\n{text}"
        try:
            result = rag.answer(question, thread_id=thread)
        except Exception:
            log.exception("Failed to answer %s", thread)
            fb.send_text(psid, SORRY)
            r.set(done_key, "failed", ex=DONE_SECONDS)
            booking.notify_handoff(thread, re.sub(r"\s+", " ", text)[:1000],
                                   "(The bot could not answer.)", subject=name)
            fb.pause(psid, "the bot could not answer")
            return {"status": "failed, handed to staff"}

        reply = result["answer"]
        # Tell each guest once that they're talking to an AI (repeated after a
        # week of silence), as the website chat and email replies already do.
        if r.set(f"casaalon:fb_disclosed:{psid}", "1", nx=True, ex=7 * 86400):
            reply = AI_NOTICE + "\n\n" + reply
        sent = fb.send_text(psid, reply)
        if sent and result.get("photos"):
            # Photos go after the text, as image messages (_photos.py, show_photos tool).
            if not fb.send_photos(psid, result["photos"]):
                log.warning("Some photos could not be sent to %s", psid)
        log.info("Reply to %s %s%s", psid, "sent" if sent else "FAILED to send (see the error above)",
                 ", handed off to staff" if result["handoff"] else "")
        r.set(done_key, "answered" if sent else "send failed", ex=DONE_SECONDS)
        if result["handoff"]:
            fb.pause(psid, "handed off to staff")
            booking.notify_handoff(thread, text[:1000], result["answer"], subject=name)
        return {"status": "answered" if sent else "send failed", "handoff": result["handoff"]}
    finally:
        if r.get(user_lock) == mid:
            r.delete(user_lock)
        r.delete(f"casaalon:fb_busy:{mid}")
