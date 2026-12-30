"""
Microsoft 365 Email Service (Graph API first, SMTP fallback)
============================================================
Sends transactional emails through the Microsoft Graph API (an app registration with the
Mail.Send permission sends as GRAPH_SENDER over HTTPS). If Graph is not configured, or a send
through it fails, the mail is sent over SMTP through an Outlook/Microsoft 365 mailbox
(smtp.office365.com, STARTTLS on port 587) instead.
Every public helper fires TWO emails:
  1.  HR notification   →  HR_NOTIFICATION_EMAIL
  2.  Thank‑you email   →  the submitting user
Errors are logged but never crash the caller (fire‑and‑forget).

Note: Microsoft has been disabling basic SMTP AUTH by default on newer
tenants. If sending fails with an authentication error, enable "SMTP AUTH"
for the sending mailbox in the Microsoft 365 admin center (Exchange admin
center → mailboxes → that mailbox → manage email apps), and use an App
Password for smtp_password if MFA is enabled on the account.
"""

import asyncio
import logging
import re
import time
from html import escape as esc
from pathlib import Path
import base64
from email.mime.application import MIMEApplication
from email.mime.image import MIMEImage
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

import aiosmtplib
import httpx

from app.config.settings import settings

logger = logging.getLogger("email_service")

# asyncio only holds a WEAK reference to tasks created via create_task(), so
# a task with no other reference can be garbage-collected before it ever
# runs — silently dropping the email with no error. Keeping a strong
# reference here (and discarding it once the task finishes) is the fix
# recommended by the asyncio docs for exactly this fire-and-forget pattern.
_background_email_tasks: set[asyncio.Task] = set()


def _fire_and_forget(coro) -> asyncio.Task:
    task = asyncio.create_task(coro)
    _background_email_tasks.add(task)
    task.add_done_callback(_background_email_tasks.discard)
    return task


# ── Config from settings ─────────────────────────────────────
HR_DEFAULT_EMAIL = "hr@jhsassociates.in"
# One address, or several separated by commas (hr@a.com, backup@a.com). Empty falls back to the default.
HR_EMAIL = (settings.hr_notification_email or "").strip() or HR_DEFAULT_EMAIL
APPOINTMENT_EMAIL = settings.appointment_notification_email
CONNECT_EMAIL = settings.connect_notification_email   # Contact Us + Request for Proposal
SENDER_EMAIL = settings.sender_email or settings.smtp_username
SENDER_NAME = settings.sender_name

SMTP_HOST = settings.smtp_host
SMTP_PORT = settings.smtp_port
SMTP_USERNAME = settings.smtp_username
SMTP_PASSWORD = settings.smtp_password

GRAPH_TENANT_ID = settings.graph_tenant_id
GRAPH_CLIENT_ID = settings.graph_client_id
GRAPH_CLIENT_SECRET = settings.graph_client_secret
GRAPH_SENDER = settings.graph_sender
GRAPH_TIMEOUT = 30
GRAPH_MAX_ATTACHMENT_BYTES = 2_800_000


# ── Company logo in the letterhead ──────────────────────────
# Sent inside each mail (not linked from the website), so it shows without "download pictures".
LOGO_CID = "jhs-logo"
LOGO_FILE = Path(__file__).resolve().parents[1] / "assets" / "email_logo.png"


def _uses_logo(html_body: str) -> bool:
    return f"cid:{LOGO_CID}" in html_body


# ── Low‑level sender ────────────────────────────────────────
# What went wrong with the most recent send (empty when it worked). Read by scripts/check_email.py.
last_error: str = ""


def _explain(exc: Exception) -> str:
    """A plain-English reason for a failed send, so the log says what to fix."""
    text = str(exc)
    low = text.lower()
    if isinstance(exc, aiosmtplib.SMTPAuthenticationError) or "authentication unsuccessful" in low or "5.7.139" in low or "5.7.3 " in low:
        return ("Microsoft refused the login. Check SMTP_USERNAME / SMTP_PASSWORD (use an App Password if the mailbox has MFA) "
                "and that 'Authenticated SMTP' is enabled for that mailbox in the Microsoft 365 admin centre. " + text)
    if _is_send_as_denied(exc):
        return ("The login worked but that mailbox is not allowed to send as the From address. "
                "Give it 'Send As' permission on the From mailbox, or set SENDER_EMAIL to the same address as SMTP_USERNAME. " + text)
    if isinstance(exc, (aiosmtplib.SMTPConnectError, aiosmtplib.SMTPConnectTimeoutError, aiosmtplib.SMTPServerDisconnected, asyncio.TimeoutError, OSError)):
        return ("Could not reach the mail server. The server may be blocking outgoing port 587 (check the firewall / hosting panel). " + text)
    return text


def _is_send_as_denied(exc: Exception) -> bool:
    low = str(exc).lower()
    return isinstance(exc, aiosmtplib.SMTPSenderRefused) or any(
        k in low for k in ("sendasdenied", "5.7.60", "not have permissions to send as", "sender address rejected")
    )


def _build_message(to_email: str, to_name: str, subject: str, html_body: str, extra_headers: dict | None,
                   from_email: str, reply_to: str | None = None, attachments: list | None = None, cc: list | None = None) -> MIMEMultipart:
    body = MIMEText(html_body, "html")
    if _uses_logo(html_body):
        body = MIMEMultipart("related")
        body.attach(MIMEText(html_body, "html"))
        image = MIMEImage(LOGO_FILE.read_bytes(), "png")
        image.add_header("Content-ID", f"<{LOGO_CID}>")
        image.add_header("Content-Disposition", "inline", filename="jhs-logo.png")
        body.attach(image)
    message = MIMEMultipart("mixed" if attachments else "related" if _uses_logo(html_body) else "alternative")
    message["From"] = f"{SENDER_NAME} <{from_email}>"
    safe_name = "".join(c for c in " ".join(str(to_name or "").split()) if c not in '<>"')[:100]
    message["To"] = f"{safe_name} <{to_email}>" if safe_name else to_email
    if cc:
        message["Cc"] = ", ".join(cc)   # the SMTP library also delivers to the addresses in this header
    message["Subject"] = " ".join(str(subject).split())[:200]   # no line breaks: blocks header injection
    if reply_to:
        message["Reply-To"] = reply_to
    if _uses_logo(html_body) and not attachments:
        for part in body.get_payload():   # the message is itself the "related" group: html + logo
            message.attach(part)
    else:
        message.attach(body)
    for filename, data, mime in (attachments or []):
        part = MIMEApplication(data, _subtype=(mime.split("/", 1)[1] if "/" in mime else "octet-stream"))
        part.add_header("Content-Disposition", "attachment", filename=filename)
        message.attach(part)
    for key, value in (extra_headers or {}).items():
        message[key] = " ".join(str(value).split())
    return message


async def _smtp_send(message: MIMEMultipart) -> None:
    await aiosmtplib.send(
        message,
        hostname=SMTP_HOST,
        port=SMTP_PORT,
        username=SMTP_USERNAME,
        password=SMTP_PASSWORD,
        start_tls=True,
        timeout=60,
    )


async def _send_via_smtp(
    to_email: str,
    to_name: str,
    subject: str,
    html_body: str,
    extra_headers: dict | None = None,
    attachments: list | None = None,
    cc: list | None = None,
) -> bool:
    """Send a single email via Outlook/Office 365 SMTP. Returns True on success.

    If Microsoft refuses the From address (the login mailbox has no 'Send As' right on it),
    the mail is sent again from the login mailbox itself, with Reply-To set to the wanted
    address, so the visitor still gets the message and replies still reach the right inbox.
    """
    global last_error
    if not SMTP_USERNAME or not SMTP_PASSWORD:
        last_error = "SMTP_USERNAME / SMTP_PASSWORD are empty: set the SMTP_USERNAME and SMTP_PASSWORD secrets"
        logger.warning("SMTP credentials not configured – skipping email to %s", to_email)
        return False

    wanted_sender = SENDER_EMAIL or SMTP_USERNAME
    try:
        await _smtp_send(_build_message(to_email, to_name, subject, html_body, extra_headers, wanted_sender, attachments=attachments, cc=cc))
        last_error = ""
        logger.info("Email sent -> %s  subject=%s", to_email, subject)
        return True
    except Exception as exc:
        if _is_send_as_denied(exc) and wanted_sender.lower() != SMTP_USERNAME.lower():
            logger.warning("Mail server refused From=%s; sending from %s instead (Reply-To %s)", wanted_sender, SMTP_USERNAME, wanted_sender)
            try:
                await _smtp_send(_build_message(to_email, to_name, subject, html_body, extra_headers, SMTP_USERNAME, reply_to=wanted_sender, attachments=attachments, cc=cc))
                last_error = ""
                logger.info("Email sent -> %s  subject=%s (from login mailbox)", to_email, subject)
                return True
            except Exception as exc2:
                exc = exc2
        last_error = _explain(exc)
        logger.error("Email send error -> %s: %s", to_email, last_error)
        return False


# ── Microsoft Graph sender ──────────────────────────────────
_graph_token_cache: dict = {"token": "", "expires": 0.0}
last_method: str = ""   # "graph" or "smtp": how the most recent mail went out (read by scripts/check_email.py)


def _graph_configured() -> bool:
    return all((GRAPH_TENANT_ID, GRAPH_CLIENT_ID, GRAPH_CLIENT_SECRET, GRAPH_SENDER))


class GraphError(Exception):
    """A Graph request failed; the message is already in plain English."""


def _graph_explain(status: int, body: str) -> str:
    """Turns a Graph / Entra error reply into what to fix. Never includes the client secret."""
    import json

    code, msg = "", ""
    try:
        data = json.loads(body)
        err = data.get("error")
        if isinstance(err, dict):
            code, msg = str(err.get("code", "")), str(err.get("message", ""))
        else:
            code, msg = str(err or ""), str(data.get("error_description", ""))
    except Exception:
        msg = body[:200]
    low = f"{code} {msg}".lower()
    if "aadsts7000215" in low or "invalid_client" in low or "aadsts7000222" in low:
        hint = "The app login was refused: GRAPH_CLIENT_SECRET is wrong or has expired. Create a new client secret in Entra ID and update the GitHub secret."
    elif "aadsts700016" in low or "aadsts90002" in low:
        hint = "Entra could not find the app or tenant. Check GRAPH_CLIENT_ID and GRAPH_TENANT_ID."
    elif "erroraccessdenied" in low or status == 403:
        hint = ("Graph refused to send as that mailbox. Check that Mail.Send (Application) has admin consent, and that the "
                "Application Access Policy includes GRAPH_SENDER's mailbox.")
    elif "mailboxnotfound" in low or "resourcenotfound" in low or status == 404 or "inactive" in low:
        hint = "The sender mailbox was not found. GRAPH_SENDER must be an existing mailbox in your Microsoft 365 tenant."
    elif status == 401:
        hint = "Graph did not accept the app token. Check admin consent for Mail.Send (Application)."
    elif status == 429:
        hint = "Microsoft is rate-limiting this app. It will work again shortly."
    else:
        hint = "Graph returned an error."
    return f"{hint} [HTTP {status} {code}] {msg[:200]}".strip()


async def _graph_token() -> str:
    """App-only access token, kept until shortly before it expires."""
    now = time.time()
    if _graph_token_cache["token"] and _graph_token_cache["expires"] > now + 60:
        return _graph_token_cache["token"]
    url = f"https://login.microsoftonline.com/{GRAPH_TENANT_ID}/oauth2/v2.0/token"
    form = {"client_id": GRAPH_CLIENT_ID, "client_secret": GRAPH_CLIENT_SECRET,
            "scope": "https://graph.microsoft.com/.default", "grant_type": "client_credentials"}
    async with httpx.AsyncClient(timeout=GRAPH_TIMEOUT) as client:
        resp = await client.post(url, data=form)
    if resp.status_code != 200:
        raise GraphError(_graph_explain(resp.status_code, resp.text))
    data = resp.json()
    _graph_token_cache["token"] = data["access_token"]
    _graph_token_cache["expires"] = now + int(data.get("expires_in", 3600))
    return _graph_token_cache["token"]


async def _graph_post(token: str, payload: dict) -> tuple[int, str]:
    url = f"https://graph.microsoft.com/v1.0/users/{GRAPH_SENDER}/sendMail"
    async with httpx.AsyncClient(timeout=GRAPH_TIMEOUT) as client:
        resp = await client.post(url, json=payload, headers={"Authorization": f"Bearer {token}"})
    return resp.status_code, resp.text


def _graph_payload(to_email: str, to_name: str, subject: str, html_body: str, extra_headers: dict | None, attachments: list | None = None, cc: list | None = None) -> dict:
    safe_name = "".join(c for c in " ".join(str(to_name or "").split()) if c not in '<>"')[:100]
    to_list = _split_recipients(to_email) or [to_email]   # "a@x.com, b@y.com" = one mail to both
    recipients = [{"address": a} for a in to_list]
    if safe_name and len(recipients) == 1:
        recipients[0]["name"] = safe_name
    message: dict = {
        "subject": " ".join(str(subject).split())[:200],   # no line breaks, same as the SMTP path
        "body": {"contentType": "HTML", "content": html_body},
        "toRecipients": [{"emailAddress": r} for r in recipients],
        "from": {"emailAddress": {"address": GRAPH_SENDER, "name": SENDER_NAME}},
    }
    if cc:
        message["ccRecipients"] = [{"emailAddress": {"address": a}} for a in cc]
    headers = [{"name": k, "value": " ".join(str(v).split())[:250]} for k, v in (extra_headers or {}).items()]
    if headers:
        message["internetMessageHeaders"] = headers
    if attachments:
        message["attachments"] = [
            {"@odata.type": "#microsoft.graph.fileAttachment", "name": filename, "contentType": mime,
             "contentBytes": base64.b64encode(data).decode("ascii")}
            for filename, data, mime in attachments
        ]
    if _uses_logo(html_body):
        message.setdefault("attachments", []).append(
            {"@odata.type": "#microsoft.graph.fileAttachment", "name": "jhs-logo.png", "contentType": "image/png",
             "contentBytes": base64.b64encode(LOGO_FILE.read_bytes()).decode("ascii"), "isInline": True, "contentId": LOGO_CID})
    return {"message": message, "saveToSentItems": True}


def _graph_can_carry(extra_headers: dict | None) -> bool:
    """Graph only accepts custom headers that start with x-; mail needing others (List-Unsubscribe) goes by SMTP."""
    return all(str(k).lower().startswith("x-") for k in (extra_headers or {}))


async def _send_via_graph(to_email: str, to_name: str, subject: str, html_body: str, extra_headers: dict | None = None, attachments: list | None = None, cc: list | None = None) -> bool:
    """Send through Microsoft Graph. Returns True when Microsoft accepted it (HTTP 202); raises GraphError otherwise."""
    payload = _graph_payload(to_email, to_name, subject, html_body, extra_headers, attachments, cc)
    try:
        token = await _graph_token()
        status, body = await _graph_post(token, payload)
        if status == 401:   # the token may have been revoked: get a fresh one once
            _graph_token_cache["token"] = ""
            token = await _graph_token()
            status, body = await _graph_post(token, payload)
    except GraphError:
        raise
    except (httpx.HTTPError, asyncio.TimeoutError, OSError) as exc:
        raise GraphError(f"Could not reach Microsoft Graph (network or timeout): {exc}") from exc
    if status != 202:
        raise GraphError(_graph_explain(status, body))
    return True


def _split_recipients(value: str | None) -> list[str]:
    """'hr@a.com, backup@a.com' -> ['hr@a.com', 'backup@a.com'] (only real-looking addresses)."""
    parts = re.split(r"[,;\s]+", str(value or ""))
    seen: list[str] = []
    for part in parts:
        part = part.strip()
        if "@" in part and part.lower() not in [x.lower() for x in seen]:
            seen.append(part)
    return seen


def hr_recipients() -> list[str]:
    return _split_recipients(HR_EMAIL) or [HR_DEFAULT_EMAIL]


async def _send_email(
    to_email: str,
    to_name: str,
    subject: str,
    html_body: str,
    extra_headers: dict | None = None,
    attachments: list | None = None,
) -> bool:
    """Send one email (to one address, or to each address in a comma-separated list). True only if every one went.
    attachments = [(filename, bytes, mime_type), ...]"""
    recipients = _split_recipients(to_email)
    if len(recipients) <= 1:
        return await _send_email_one(recipients[0] if recipients else to_email, to_name, subject, html_body, extra_headers, attachments)
    results = [await _send_email_one(r, to_name, subject, html_body, extra_headers, attachments) for r in recipients]
    return all(results)


async def _send_email_one(
    to_email: str,
    to_name: str,
    subject: str,
    html_body: str,
    extra_headers: dict | None = None,
    attachments: list | None = None,
    cc: list | None = None,
) -> bool:
    """Send one email: Microsoft Graph first, SMTP as the fallback. Returns True on success."""
    global last_error, last_method
    copy = {"cc": cc} if cc else {}
    graph_error = ""
    # Graph's simple send accepts about 4 MB in all (attachments grow by a third when encoded): bigger mail goes by SMTP
    small_enough = sum(len(a[1]) for a in (attachments or [])) <= GRAPH_MAX_ATTACHMENT_BYTES
    if _graph_configured() and _graph_can_carry(extra_headers) and small_enough:
        try:
            await _send_via_graph(to_email, to_name, subject, html_body, extra_headers, attachments, **copy)
            last_error, last_method = "", "graph"
            logger.info("Email sent (Graph) -> %s  subject=%s", to_email, subject)
            return True
        except GraphError as exc:
            graph_error = str(exc)
            logger.error("Graph send error -> %s: %s", to_email, graph_error)
    smtp_ok = await _send_via_smtp(to_email, to_name, subject, html_body, extra_headers, attachments, **copy)
    if smtp_ok:
        last_method = "smtp"
        if graph_error:
            logger.warning("Email to %s went by SMTP because Graph failed", to_email)
        return True
    if graph_error:
        last_error = f"Graph: {graph_error} | SMTP: {last_error}"
    return False


def log_email_settings() -> None:
    """One line at start-up saying how mail will be sent, so a missing secret is obvious in the logs."""
    smtp_ok = bool(SMTP_USERNAME and SMTP_PASSWORD)
    if _graph_configured():
        logger.info("Email on: Microsoft Graph as %s (tenant %s...), SMTP fallback %s", GRAPH_SENDER, GRAPH_TENANT_ID[:8], "ready" if smtp_ok else "not set")
    elif smtp_ok:
        logger.info("Email on: SMTP login=%s  from=%s  server=%s:%s (Graph not configured)", SMTP_USERNAME, SENDER_EMAIL or SMTP_USERNAME, SMTP_HOST, SMTP_PORT)
    else:
        logger.warning("EMAIL OFF: neither Microsoft Graph (GRAPH_* secrets) nor SMTP (SMTP_* secrets) is set, so no email will be sent")


# ── Shared HTML wrapper (letterhead layout) ──────────────────
FIRM_ADDRESS = "C - 701, Mary Ellen, Ceasars Cross Road, Amboli, Andheri (W), Mumbai &ndash; 400058"
FIRM_PHONE = "+91 8097095057"
HR_PHONE = "+91 8097093034"   # shown in the career and alumni acknowledgement emails
FIRM_WEBSITE = "jhsassociates.in"
FIRM_EMAIL = "connect@jhsassociates.in"

NAVY = "#0f2340"
CRIMSON = "#B01E2E"


class _Html(str):
    """Marks a value as already-safe HTML so _row does not escape it again."""


def _letter_date() -> str:
    from datetime import datetime, timedelta, timezone

    ist = timezone(timedelta(hours=5, minutes=30))
    return datetime.now(ist).strftime("%d %B %Y")


def _wrap_html(title: str, body_rows: str, phone: str = FIRM_PHONE) -> str:
    """Return a styled HTML email in a professional letterhead layout.

    `phone` is the number shown in the letterhead and footer: the firm number by default,
    the HR number for the career and alumni emails.
    """
    from html import escape as _esc

    title = _esc(title)
    automated = "Warm regards" not in body_rows
    signoff = (
        f"""<tr><td colspan="2" style="padding:22px 0 0;font-size:12px;color:#8a93a3;line-height:1.6;">
              This is an automated message from the JHS website.</td></tr>"""
        if automated else ""
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>{title}</title></head>
<body style="margin:0;padding:0;background:#eef0f4;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef0f4;padding:32px 12px;">
    <tr><td align="center">
      <table role="presentation" width="640" cellpadding="0" cellspacing="0" style="width:100%;max-width:640px;background:#ffffff;box-shadow:0 6px 28px rgba(15,35,64,0.10);">
        <tr>
          <!-- ───────── letter ───────── -->
          <td valign="top" style="padding:0;">
            <!-- letterhead -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="padding:34px 36px 20px;">
                  <img src="cid:{LOGO_CID}" width="280" height="61" alt="JHS &amp; Associates LLP, Chartered Accountants"
                       style="display:block;border:0;width:280px;max-width:100%;height:auto;">
                </td>
              </tr>
              <tr>
                <td style="padding:6px 36px 18px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
                    <td valign="top" style="font-size:12px;line-height:1.75;color:#44506a;">
                      <strong style="color:{CRIMSON};">Website</strong>&nbsp; : &nbsp;<a href="https://{FIRM_WEBSITE}" style="color:#44506a;text-decoration:none;">{FIRM_WEBSITE}</a><br>
                      <strong style="color:{CRIMSON};">Email</strong>&nbsp; : &nbsp;<a href="mailto:{FIRM_EMAIL}" style="color:#44506a;text-decoration:none;">{FIRM_EMAIL}</a><br>
                      <strong style="color:{CRIMSON};">Phone</strong>&nbsp; : &nbsp;{_esc(phone)}<br>
                      <strong style="color:{CRIMSON};">Date</strong>&nbsp; : &nbsp;{_letter_date()}
                    </td>
                  </tr></table>
                </td>
              </tr>
              <tr><td style="padding:0 36px;"><div style="border-top:1px solid #d9dde6;font-size:0;line-height:0;">&nbsp;</div></td></tr>
              <!-- title + content -->
              <tr>
                <td style="padding:24px 36px 6px;">
                  <h2 style="margin:0;color:{NAVY};font-size:19px;line-height:1.35;font-weight:700;">{title}</h2>
                  <div style="width:42px;height:3px;background:{CRIMSON};margin-top:10px;font-size:0;line-height:0;">&nbsp;</div>
                </td>
              </tr>
              <tr>
                <td style="padding:14px 36px 30px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;color:#2b3445;">
                    {body_rows}
                    {signoff}
                  </table>
                </td>
              </tr>
              <!-- footer -->
              <tr><td style="padding:0 36px;"><div style="border-top:2px solid {CRIMSON};opacity:0.85;font-size:0;line-height:0;">&nbsp;</div></td></tr>
              <tr>
                <td style="padding:16px 36px 26px;font-size:12px;line-height:1.8;color:#44506a;">
                  <strong style="color:{NAVY};font-size:13px;">JHS &ndash; Chartered Accountants</strong><br>
                  {FIRM_ADDRESS}<br>
                  <span style="color:{CRIMSON};font-weight:700;">Phone</span>&nbsp; {_esc(phone)}<br>
                  <span style="color:{CRIMSON};font-weight:700;">Email</span>&nbsp; <a href="mailto:{FIRM_EMAIL}" style="color:#44506a;text-decoration:none;">{FIRM_EMAIL}</a><br>
                  <span style="color:{CRIMSON};font-weight:700;">Website</span>&nbsp; <a href="https://{FIRM_WEBSITE}" style="color:#44506a;text-decoration:none;">{FIRM_WEBSITE}</a>
                </td>
              </tr>
            </table>
          </td>
          <!-- ───────── side stripe ───────── -->
          <td width="26" valign="top" bgcolor="{CRIMSON}" style="width:26px;background-color:{CRIMSON};background-image:linear-gradient(to bottom,{NAVY} 0%,{NAVY} 52%,{CRIMSON} 52%,{CRIMSON} 100%);font-size:0;line-height:0;">&nbsp;</td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>"""


def _row(label: str, value: str) -> str:
    """One labelled detail line. Plain values are HTML-escaped; wrap trusted markup in _Html()."""
    from html import escape as _esc

    if isinstance(value, _Html):
        shown = str(value)
    else:
        shown = _esc(str(value if value is not None else "")).replace("\r\n", "\n").replace("\n", "<br>")
    return f"""
    <tr>
      <td width="150" valign="top" style="padding:12px 14px 10px 0;border-bottom:1px solid #edf0f5;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#7b869a;">{_esc(label)}</td>
      <td valign="top" style="padding:10px 0;border-bottom:1px solid #edf0f5;font-size:14px;line-height:1.55;color:#1f2a3d;word-break:break-word;">{shown}</td>
    </tr>"""


# ══════════════════════════════════════════════════════════════
#  1.  CONTACT FORM
# ══════════════════════════════════════════════════════════════

async def notify_hr_new_contact(data: dict) -> None:
    """Fire‑and‑forget: HR + user emails for Contact form."""
    name = data.get("name", "")
    email = data.get("email", "")

    # ── HR notification ──
    rows = (
        _row("Name", name)
        + _row("Email", email)
        + _row("Phone", data.get("phone") or "—")
        + _row("Company", data.get("company") or "—")
        + _row("Service Interested", data.get("service") or "—")
        + _row("Preferred Office", data.get("office") or "—")
        + _row("Message", data.get("message", ""))
    )
    hr_html = _wrap_html("New Contact Form Submission", rows)
    _fire_and_forget(
        _send_email(CONNECT_EMAIL, "JHS Connect", f"New Contact Submission from {name}", hr_html)
    )

    # ── User thank‑you ──
    user_body = _wrap_html(
        "Thank You for Contacting Us",
        f"""
        <tr><td colspan="2" style="padding:12px 0;line-height:1.7;color:#333;">
          Dear <strong>{esc(name)}</strong>,<br><br>
          Thank you for reaching out to <strong>JHS</strong>.
          We have received your message and our team will get back to you shortly.<br><br>
          If your query is urgent, please feel free to call us directly.<br><br>
          Warm regards,<br>
          <strong>JHS &amp; Associates LLP</strong>
        </td></tr>
        """,
    )
    _fire_and_forget(
        _send_email(email, name, "Thank you for contacting JHS", user_body)
    )


# ══════════════════════════════════════════════════════════════
#  2.  ALUMNI REGISTRATION
# ══════════════════════════════════════════════════════════════

async def notify_hr_new_alumni(data: dict) -> None:
    """Fire‑and‑forget: HR + user emails for Alumni registration."""
    first = data.get("first_name", "")
    last = data.get("last_name", "")
    full_name = f"{first} {last}".strip()
    email = data.get("email", "")

    rows = (
        _row("Name", full_name)
        + _row("Email", email)
        + _row("Phone", data.get("phone") or "—")
        + _row("Current Company", data.get("company", ""))
        + _row("Designation", data.get("designation", ""))
        + _row("Tenure at JHS", data.get("tenure", ""))
        + _row("Last Role at JHS", data.get("last_role", ""))
        + _row("Message", data.get("message") or "—")
    )
    hr_html = _wrap_html("New Alumni Registration", rows)
    _fire_and_forget(
        _send_email(HR_EMAIL, "JHS HR Team", f"New Alumni Registration: {full_name}", hr_html)
    )

    user_body = _wrap_html(
        "Welcome Back to the JHS Alumni Network",
        f"""
        <tr><td colspan="2" style="padding:12px 0;line-height:1.7;color:#333;">
          Dear <strong>{esc(full_name)}</strong>,<br><br>
          Thank you for registering with the <strong>JHS Alumni Network</strong>.
          We're delighted to stay connected with you!<br><br>
          Our team will review your details and reach out if there are any upcoming alumni events or opportunities.<br><br>
          Warm regards,<br>
          <strong>JHS &amp; Associates LLP</strong>
        </td></tr>
        """,
        phone=HR_PHONE,
    )
    _fire_and_forget(
        _send_email(email, full_name, "Welcome back to JHS Alumni Network", user_body)
    )


# ══════════════════════════════════════════════════════════════
#  3.  CLIENT FEEDBACK
# ══════════════════════════════════════════════════════════════

async def notify_hr_new_feedback(data: dict) -> None:
    """Fire‑and‑forget: HR + user emails for Client Feedback."""
    client = data.get("client_name", "")
    person_name = data.get("name", "")
    designation = data.get("designation", "")
    # Feedback has no direct user email, so we skip user thank‑you
    # Actually, there's no email field in the feedback schema.
    # Only send HR notification.

    rows = (
        _row("Client Name", client)
        + _row("Submitted By", f"{person_name}, {designation}")
        + _row("Nature of Assignment", data.get("nature_of_assignment", ""))
        + _row("Period", data.get("period_of_assignment") or "—")
        + _row("Overall Rating", f"{data.get('overall', 0)} / 5")
        + _row("Would Refer", data.get("would_refer", "—"))
        + _row("Delighted by Service", data.get("delighted_by_service", "—"))
        + _row("Testimonial", data.get("testimonial") or "—")
        + (_row("Publication consent",
                "Not recorded - do not publish" if data.get("testimonial_publication") is None
                else ("Given" if data["testimonial_publication"].get("consent") else "Not given - do not publish"))
           if data.get("testimonial") else "")
    )
    hr_html = _wrap_html("New Client Feedback Received", rows)
    _fire_and_forget(
        _send_email(
            HR_EMAIL, "JHS HR Team",
            f"New Client Feedback from {client}",
            hr_html,
        )
    )


# ══════════════════════════════════════════════════════════════
#  4.  CAREER APPLICATION
# ══════════════════════════════════════════════════════════════

def _hr_application_html(data: dict, job_title: str) -> str:
    """The "New Job Application Received" mail the HR team gets."""
    name = data.get("full_name", "")
    email = data.get("email", "")

    def _with_other(value: str | None, other: str | None) -> str:
        if not value:
            return "—"
        if other:
            return f"{value} ({other})"
        return value

    how_heard = _with_other(data.get("how_heard"), data.get("how_heard_detail"))

    rows = (
        _row("Candidate Name", name)
        + _row("Email", email)
        + _row("Phone", data.get("phone", ""))
        + _row("Applied For", job_title)
        + _row("Place of Residence", data.get("place_of_residence") or "—")
        + _row("Location", data.get("current_location") or "—")
        + _row("Experience", data.get("experience_years") or "—")
        + _row("Highest Qualification", _with_other(data.get("highest_qualification"), data.get("highest_qualification_other")))
        + _row("Profile", _with_other(data.get("profile"), data.get("profile_other")))
        + _row("Current CTC", data.get("current_ctc") or "—")
        + _row("Expected CTC", data.get("expected_ctc") or "—")
        + _row("How They Heard About Us", how_heard)
        + _row("Remark", data.get("cover_letter") or "—")
        + _row("Resume", "Attached in the admin panel")
    )
    if data.get("ats_status") in ("matched", "below"):
        verdict = "Match (60%+)" if data.get("ats_match") else "Below the 60% match line"
        rows = _row("ATS Resume Match", f"{data.get('ats_score')}% — {verdict}") + rows
    elif data.get("ats_status") == "unreadable":
        rows = _row("ATS Resume Match", "Resume text could not be read — review manually") + rows
    return _wrap_html("New Job Application Received", rows)


async def _deliver_each(recipients: list[str], to_name: str, subject: str, html: str) -> list[dict]:
    """Sends to every address on its own and keeps a plain record of how each one went."""
    out = []
    for recipient in recipients:
        ok = await _send_email_one(recipient, to_name, subject, html)
        out.append({"to": recipient, "ok": bool(ok), "method": last_method if ok else "", "error": "" if ok else last_error})
    return out


async def send_hr_application_email(data: dict, job_title: str, record: bool = True, test: bool = False) -> dict:
    """Mails the HR inbox(es) about a job application and (when `record`) saves how it went on the application,
    so a delivery problem shows in the admin panel instead of failing silently."""
    from datetime import datetime, timezone

    name = data.get("full_name", "")
    subject = f"New Job Application: {name} for {job_title}"
    if test:
        subject = f"TEST – {subject}"
    results = await _deliver_each(hr_recipients(), "JHS HR Team", subject, _hr_application_html(data, job_title))
    status = {"to": [r["to"] for r in results], "ok": all(r["ok"] for r in results), "results": results, "at": datetime.now(timezone.utc)}
    if record and data.get("_id") is not None:
        try:
            from app.database.connection import get_database
            await get_database()["career_applications"].update_one({"_id": data["_id"]}, {"$set": {"hr_email_status": status}})
        except Exception:   # recording is a convenience; it must never break the application itself
            logger.warning("Could not save the HR email status for application %s", data.get("_id"), exc_info=True)
    return status


async def notify_hr_new_application(data: dict, job_title: str) -> None:
    """Fire‑and‑forget: HR + user emails for Career application."""
    name = data.get("full_name", "")
    email = data.get("email", "")

    _fire_and_forget(send_hr_application_email(data, job_title))

    user_body = _wrap_html(
        f"Application Received — {job_title}",
        f"""
        <tr><td colspan="2" style="padding:12px 0;line-height:1.7;color:#333;">
          Dear <strong>{esc(name)}</strong>,<br><br>
          Thank you for applying for the position of <strong>{esc(job_title)}</strong>
          at <strong>JHS</strong>.<br><br>
          Our HR team has received your application and will review it carefully.
          If your profile matches our requirements, we will reach out to schedule the next steps.<br><br>
          We appreciate your interest in joining JHS and wish you all the best.<br><br>
          Warm regards,<br>
          <strong>HR Team<br>JHS &amp; Associates LLP</strong>
        </td></tr>
        """,
        phone=HR_PHONE,
    )
    _fire_and_forget(
        _send_email(
            email, name,
            f"Application Received – {job_title} at JHS",
            user_body,
        )
    )


# ══════════════════════════════════════════════════════════════
#  5.  APPOINTMENT BOOKING
# ══════════════════════════════════════════════════════════════

async def notify_hr_new_appointment(data: dict) -> None:
    """Fire‑and‑forget: team (connect@) + user emails for a Book Appointment submission."""
    name = data.get("full_name", "")
    email = data.get("email", "")
    mobile = data.get("mobile", "")
    speciality = data.get("speciality", "")
    partner = data.get("partner") or "Any available partner"

    reference = data.get("reference") or ""
    rows = (
        (_row("Reference", reference) if reference else "")
        + _row("Name", name)
        + _row("Mobile", f"+91 {esc(mobile)}")
        + _row("Email", email)
        + _row("City", data.get("city") or "—")
        + _row("Speciality", speciality)
        + _row("Preferred Partner", partner)
        + _row("Notes", data.get("message") or "—")
    )
    hr_html = _wrap_html("New Appointment Request", rows)
    subject = f"New Appointment Request: {name}"
    if data.get("partner"):
        subject += f" → {data['partner']}"
    _fire_and_forget(
        _send_email(APPOINTMENT_EMAIL, "JHS Appointments", subject, hr_html)
    )

    user_body = _wrap_html(
        "Appointment Request Received",
        f"""
        <tr><td colspan="2" style="padding:12px 0;line-height:1.7;color:#333;">
          Dear <strong>{esc(name)}</strong>,<br><br>
          Thank you for booking an appointment with <strong>JHS</strong>
          for <strong>{esc(speciality)}</strong>.<br><br>
          {("Your booking reference is <strong>" + esc(reference) + "</strong>.<br><br>") if reference else ""}
          Our team will call you on <strong>+91 {esc(mobile)}</strong> shortly to confirm
          a convenient time for your appointment.<br><br>
          Warm regards,<br>
          <strong>JHS &amp; Associates LLP</strong>
        </td></tr>
        """,
    )
    _fire_and_forget(
        _send_email(email, name, "Your appointment request — JHS", user_body)
    )


# ══════════════════════════════════════════════════════════════
#  6.  CONSULTATION REQUEST (Consulting page — partner booking)
# ══════════════════════════════════════════════════════════════

async def notify_hr_new_consultation_request(data: dict) -> None:
    """Fire‑and‑forget: team (connect@) + user emails for a partner consultation request."""
    name = data.get("user_name", "")
    email = data.get("user_email", "")
    partner_name = data.get("partner_name", "")
    partner_role = data.get("partner_role") or "—"
    appointment_type = data.get("appointment_type", "")

    rows = (
        _row("Requested By", name)
        + _row("Email", email)
        + _row("Partner", partner_name)
        + _row("Partner Role", partner_role)
        + _row("Location", data.get("partner_location") or "—")
        + _row("Appointment Type", appointment_type)
        + _row("Notes", data.get("message") or "—")
    )
    hr_html = _wrap_html("New Consultation Request", rows)
    _fire_and_forget(
        _send_email(
            APPOINTMENT_EMAIL, "JHS Appointments",
            f"New Consultation Request: {name} → {partner_name}",
            hr_html,
        )
    )

    user_body = _wrap_html(
        "Consultation Request Received",
        f"""
        <tr><td colspan="2" style="padding:12px 0;line-height:1.7;color:#333;">
          Dear <strong>{esc(name)}</strong>,<br><br>
          Thank you for requesting a <strong>{appointment_type}</strong> with
          <strong>{esc(partner_name)}</strong> at <strong>JHS</strong>.<br><br>
          Our team will reach out to you on <strong>{esc(email)}</strong> shortly to confirm the schedule.<br><br>
          Warm regards,<br>
          <strong>JHS &amp; Associates LLP</strong>
        </td></tr>
        """,
    )
    _fire_and_forget(
        _send_email(email, name, "Your consultation request — JHS", user_body)
    )


# ══════════════════════════════════════════════════════════════
#  7.  REQUEST FOR PROPOSAL
# ══════════════════════════════════════════════════════════════

async def notify_hr_new_proposal(data: dict) -> None:
    """Fire‑and‑forget: HR + user emails for a Request for Proposal submission."""
    full_name = f"{data.get('first_name', '')} {data.get('last_name', '')}".strip()
    email = data.get("email", "")
    subject_line = data.get("subject", "")

    rows = (
        _row("Name", full_name)
        + _row("Email", email)
        + _row("Phone", data.get("phone") or "—")
        + _row("Reason for Inquiry", data.get("inquiry_reason", ""))
        + _row("Subject", subject_line)
        + _row("Message", data.get("message") or "—")
    )
    hr_html = _wrap_html("New Request for Proposal", rows)
    _fire_and_forget(
        _send_email(CONNECT_EMAIL, "JHS Connect", f"New Proposal Request: {full_name}", hr_html)
    )

    user_body = _wrap_html(
        "Request Received",
        f"""
        <tr><td colspan="2" style="padding:12px 0;line-height:1.7;color:#333;">
          Dear <strong>{esc(full_name)}</strong>,<br><br>
          Thank you for reaching out to <strong>JHS</strong>{f" regarding <strong>{esc(subject_line)}</strong>" if data.get("user_id") else ""}.<br><br>
          Our team has received your request and will get back to you within one business day.<br><br>
          Warm regards,<br>
          <strong>JHS &amp; Associates LLP</strong>
        </td></tr>
        """,
    )
    _fire_and_forget(
        _send_email(email, full_name, "Your request has been received — JHS", user_body)
    )


# ══════════════════════════════════════════════════════════════
#  8.  SITE ACCOUNT WELCOME
# ══════════════════════════════════════════════════════════════

async def send_user_welcome_email(user: dict) -> None:
    """Fire-and-forget welcome email for a new unified site account.
    Best-effort only — a missing/broken mailbox must never block signup,
    which is why every caller uses _fire_and_forget rather than awaiting
    this directly."""
    name = user.get("name") or user.get("first_name") or "there"
    email = user.get("email", "")

    body = _wrap_html(
        "Welcome to JHS",
        f"""
        <tr><td colspan="2" style="padding:12px 0;line-height:1.7;color:#333;">
          Dear <strong>{esc(name)}</strong>,<br><br>
          Your account has been created successfully. You can now download our
          white papers, newsletters, articles and regulatory updates, apply for
          open roles, request a proposal and book appointments — all using this
          one sign-in.<br><br>
          Warm regards,<br>
          <strong>JHS &amp; Associates LLP</strong>
        </td></tr>
        """,
    )
    _fire_and_forget(
        _send_email(email, name, "Welcome to JHS", body)
    )


# ══════════════════════════════════════════════════════════════
#  EVENT REGISTRATION (Excellencia, Knowledge Setu, office events)
# ══════════════════════════════════════════════════════════════

async def notify_event_registration(event: dict, name: str, email: str, reference: str) -> None:
    """Fire-and-forget confirmation to the person who registered (values are HTML-escaped)."""
    from datetime import timezone as _tz, timedelta as _td
    from html import escape

    ist = _tz(_td(hours=5, minutes=30))

    def when(dt):
        if dt is None:
            return ""
        dt = dt.replace(tzinfo=_tz.utc) if dt.tzinfo is None else dt
        return dt.astimezone(ist).strftime("%A, %d %B %Y, %I:%M %p IST")

    title = escape(event.get("title", "the event"))
    rows = (
        _row("Event", _Html(f"<strong>{title}</strong>"))
        + _row("Type", event.get("event_type", ""))
        + _row("When", when(event.get("start_at")))
        + _row("Format", event.get("mode", "Online"))
    )
    if event.get("venue"):
        rows += _row("Venue", event["venue"])
    if event.get("join_link"):
        link = escape(event["join_link"], quote=True)
        rows += _row("Join link", _Html(f'<a href="{link}" style="color:#B01E2E;">{link}</a>'))
    rows += _row("Your reference", reference)

    body = _wrap_html(
        "You are registered",
        f"""
        <tr><td colspan="2" style="padding:12px 0;line-height:1.7;color:#333;">
          Dear <strong>{escape(name)}</strong>,<br><br>
          Thank you for registering. Your seat for <strong>{title}</strong> is confirmed.
        </td></tr>
        {rows}
        <tr><td colspan="2" style="padding:16px 0 0;line-height:1.7;color:#333;">
          Please keep this email — it has everything you need to join.<br><br>
          Warm regards,<br><strong>JHS &amp; Associates LLP</strong>
        </td></tr>
        """,
    )
    _fire_and_forget(_send_email(email, name, f"You're registered: {event.get('title', 'JHS event')}", body))
