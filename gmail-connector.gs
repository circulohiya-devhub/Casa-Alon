/**
 * Casa Alon Gmail connector (Google Apps Script)
 *
 * Runs inside the hotel's Gmail account. Every few minutes it checks the inbox
 * for new guest emails, sends each one to the same AI bot as the website chat
 * (POST /api/gmail), and replies in the same Gmail thread.
 *
 * SETUP (once, signed in to the hotel's Gmail account):
 *   1. Go to https://script.google.com and click "New project". Name it
 *      "Casa Alon email bot".
 *   2. Replace the contents of Code.gs with this whole file, and save.
 *   3. Project Settings (gear icon) > Script properties > Add script property:
 *        Property: EMAIL_CHANNEL_KEY
 *        Value:    the same secret you set as EMAIL_CHANNEL_KEY in Vercel
 *   4. Back in the editor, choose the function "setup" in the toolbar and click
 *      Run. Google asks you to allow access to Gmail and to connect to external
 *      services: review and allow. ("Google hasn't verified this app" is normal
 *      for your own script: click Advanced, then "Go to Casa Alon email bot".)
 *   5. Done. To stop the bot, run "stopBot".
 *
 * Labels it adds in Gmail:
 *   AI/Answered      the bot replied in this thread
 *   AI/Needs staff   a guest asked for a person, or the bot couldn't help:
 *                    staff should follow up in the thread
 *   AI/Skipped       automated mail the bot ignores (newsletters, OTA notices, ...)
 */

const BOT_URL = "https://casa-alon.vercel.app/api/gmail";
const CHECK_EVERY_MINUTES = 5;  // Apps Script allows 1, 5, 10, 15 or 30
const MAX_THREADS_PER_RUN = 5;
const SIGNATURE =
  "\n\nCasa Alon Hotel\n" +
  "This reply was written by our AI assistant. Reply \"person\" anytime to reach our staff.";

// Senders and headers that mean an email isn't from a guest writing to us.
const SKIP_SENDER = /(no-?reply|do-?not-?reply|mailer-daemon|postmaster|bounce|notifications?@)/i;
// The bot's own staff alerts ("[Casa Alon chat] ...") must never be answered.
const SKIP_SUBJECT = /^\s*(re:\s*)?\[Casa Alon chat\]/i;
const SKIP_DOMAINS = [
  "booking.com", "agoda.com", "expedia.com", "hotels.com", "airbnb.com", "trip.com",
  "traveloka.com", "tripadvisor.com", "hotelogix.com", "staygrid.com", "facebookmail.com",
];

function setup() {
  stopBot();
  ScriptApp.newTrigger("checkInbox").timeBased().everyMinutes(CHECK_EVERY_MINUTES).create();
  ["AI/Answered", "AI/Needs staff", "AI/Skipped"].forEach(getLabel_);
  Logger.log("Email bot is on: checking every " + CHECK_EVERY_MINUTES + " minutes.");
}

function stopBot() {
  ScriptApp.getProjectTriggers()
    .filter((t) => t.getHandlerFunction() === "checkInbox")
    .forEach((t) => ScriptApp.deleteTrigger(t));
  Logger.log("Email bot is off.");
}

function checkInbox() {
  // A run can take a while (placing a hold takes up to a minute), so never
  // let two runs overlap: that could answer the same email twice.
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const key = PropertiesService.getScriptProperties().getProperty("EMAIL_CHANNEL_KEY");
    if (!key) throw new Error("Set the EMAIL_CHANNEL_KEY script property first (see SETUP).");
    const me = Session.getEffectiveUser().getEmail().toLowerCase();
    const threads = GmailApp.search(
      'in:inbox newer_than:3d -label:"AI/Skipped" -label:"AI/Needs staff"', 0, 20);
    let handled = 0;
    for (const thread of threads) {
      if (handled >= MAX_THREADS_PER_RUN) break;
      const messages = thread.getMessages();
      const last = messages[messages.length - 1];
      const fromEmail = emailAddress_(last.getFrom());
      if (fromEmail === me) continue;  // we replied last: nothing new from the guest
      if (shouldSkip_(last, fromEmail)) {
        thread.addLabel(getLabel_("AI/Skipped"));
        continue;
      }
      try {
        if (answer_(thread, last, fromEmail, key)) handled++;
      } catch (e) {
        // For example a slow reply while a hold is being placed: the bot keeps
        // working, and the next run picks up its answer.
        Logger.log("Will retry thread " + thread.getId() + ": " + e);
      }
    }
  } finally {
    lock.releaseLock();
  }
}

function answer_(thread, message, fromEmail, key) {
  let text = cleanBody_(message.getPlainBody());
  const attachments = message.getAttachments().length;
  if (attachments) {
    text += "\n\n[The guest attached " + attachments + " file(s), which you can't open. " +
      "Tell them a staff member will check it.]";
  }
  if (!text.trim()) return false;

  const response = UrlFetchApp.fetch(BOT_URL, {
    method: "post",
    contentType: "application/json",
    headers: { "X-Email-Key": key },
    muteHttpExceptions: true,
    payload: JSON.stringify({
      thread_id: thread.getId(),
      message_id: message.getId(),
      from_email: fromEmail,
      from_name: displayName_(message.getFrom()),
      subject: message.getSubject(),
      text: text,
    }),
  });

  const code = response.getResponseCode();
  if (code === 429) {  // too many emails from this thread or sender
    thread.addLabel(getLabel_("AI/Needs staff"));
    return false;
  }
  if (code !== 200) {  // try again on the next run
    Logger.log("Bot returned " + code + " for thread " + thread.getId() + ": " + response.getContentText());
    return false;
  }
  const result = JSON.parse(response.getContentText());
  if (result.status !== "ok") return false;  // still processing: answered on a later run

  const photos = (result.photos || []).filter(function (p) { return /^https:\/\//.test(p.url); }).slice(0, 4);
  if (photos.length) {
    // Photos the assistant chose (show_photos): shown as pictures in the email,
    // with plain links in the text version for email apps that block images.
    const plain = result.answer + "\n\nPhotos:\n" +
      photos.map(function (p) { return p.caption + ": " + p.url; }).join("\n") + SIGNATURE;
    message.reply(plain, { htmlBody: replyHtml_(result.answer, photos) });
  } else {
    message.reply(result.answer + SIGNATURE);
  }
  thread.addLabel(getLabel_("AI/Answered"));
  if (result.handoff || attachments) thread.addLabel(getLabel_("AI/Needs staff"));
  return true;
}

// The reply as HTML: the bot's text, then each photo with its caption, then
// the signature. Everything from the bot is escaped, so it can't add markup.
function replyHtml_(answer, photos) {
  const esc = function (t) {
    return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };
  const paragraphs = esc(answer).replace(/\n/g, "<br>");
  const pics = photos.map(function (p) {
    return '<div style="margin:16px 0 0">' +
      '<a href="' + esc(p.url) + '"><img src="' + esc(p.url) + '" alt="' + esc(p.caption) + '" width="480" ' +
      'style="display:block;width:100%;max-width:480px;height:auto;border-radius:8px"></a>' +
      '<div style="font-size:12px;color:#666;margin-top:4px">' + esc(p.caption) + '</div></div>';
  }).join("");
  const signature = esc(SIGNATURE).replace(/\n/g, "<br>");
  return '<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.5;color:#222">' +
    paragraphs + pics + '<div style="margin-top:16px">' + signature + "</div></div>";
}

function shouldSkip_(message, fromEmail) {
  if (SKIP_SENDER.test(fromEmail)) return true;
  if (SKIP_SUBJECT.test(message.getSubject() || "")) return true;
  const domain = fromEmail.split("@")[1] || "";
  if (SKIP_DOMAINS.some((d) => domain === d || domain.endsWith("." + d))) return true;
  const auto = (message.getHeader("Auto-Submitted") || "").toLowerCase();
  if (auto && auto !== "no") return true;
  if (/^(bulk|list|junk)$/i.test((message.getHeader("Precedence") || "").trim())) return true;
  if (message.getHeader("List-Unsubscribe")) return true;
  if (message.getHeader("X-Autoreply") || message.getHeader("X-Autorespond")) return true;
  return false;
}

// Keep only the guest's new text: drop the quoted earlier emails and signature.
function cleanBody_(body) {
  let text = body.replace(/\r/g, "");
  text = text.split(/\n\s*On [\s\S]{0,300}?wrote:\s*\n/)[0];
  text = text.split(/\n-{2,}\s*Original Message\s*-{2,}/i)[0];
  text = text.split(/\n_{5,}\s*\n\s*From:/)[0];
  text = text.split(/\n--\s*\n/)[0];
  text = text.split("\n").filter((line) => !line.startsWith(">")).join("\n");
  return text.trim().slice(0, 5000);
}

function emailAddress_(from) {
  const match = from.match(/<([^>]+)>/);
  return (match ? match[1] : from).trim().toLowerCase();
}

function displayName_(from) {
  const name = from.replace(/<[^>]*>/, "").replace(/"/g, "").trim();
  return name.includes("@") ? "" : name.slice(0, 100);
}

function getLabel_(name) {
  return GmailApp.getUserLabelByName(name) || GmailApp.createLabel(name);
}
