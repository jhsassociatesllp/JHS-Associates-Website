"""
The notice and consent lines each form shows (versioned content).

The website asks for these (GET /api/consent-notices) and shows exactly this, so what a visitor
sees and what is stored with their consent are the same words.

THE TEXTS BELOW ARE PLACEHOLDERS. When the approved wording arrives for a form: replace its notice
and item labels, give it new `notice_version` and `consent_version` names, set `effective_date`
and set `approved` to True. No other file needs to change.

Translations: app/content/notice_translations/. languages.json lists the languages offered and the
sentence shown when a language has no approved text yet; one file per language, <code>.json, holds Legal's
approved text for each form. Adding a language is a new file there and a line in languages.json, no code. Only
files marked "approved": true are used, and nothing is ever machine-translated: a language without an approved
text for a form falls back to the English notice together with the availability sentence.

Shown only when CONSENT_NOTICES_ENABLED is true; otherwise every form works as before.
"""
import json
import logging
from pathlib import Path
from typing import Optional

from fastapi import HTTPException

from app.config.settings import settings
from app.database.connection import get_database

_TODO = "[Placeholder – Legal to supply]"
_HEADINGS = (
    "Why we use it",
    "How long we keep it",
    "Withdrawing your consent",
    "Your rights",
    "Complaints to the Data Protection Board",
    "Grievance Officer",
)
_CONTACT_LINE = "I agree to the Privacy Policy and consent to JHS contacting me about this request."


def _item(item_id: str, label: str, required: bool = True) -> dict:
    return {"id": item_id, "label": f"{_TODO} {label}", "required": required}


# The two résumé forms also have to say what the software does with the file
_RESUME_HEADINGS = ("How your resume is processed", "What is taken from it")


def _form(form_id: str, collected: str, *items: dict) -> dict:
    headings = _HEADINGS[:1] + _RESUME_HEADINGS + _HEADINGS[1:] if form_id in ("resume_check", "career_application") else _HEADINGS
    return {
        "notice_version": f"{form_id}-notice-placeholder-1",
        "consent_version": f"{form_id}-consent-placeholder-1",
        "effective_date": None,
        "approved": False,
        "notice": [{"heading": "What we collect", "text": f"{_TODO} Fields on this form: {collected}."}]
        + [{"heading": heading, "text": _TODO} for heading in headings],
        "items": list(items),
    }


NOTICES: dict[str, dict] = {
    "contact": _form("contact", "name, email address, phone number, company, service, message",
                     _item("handle_request", _CONTACT_LINE)),
    "proposal": _form("proposal", "name, email address, phone number, reason for enquiry, subject, message",
                      _item("handle_request", _CONTACT_LINE)),
    "alumni": _form("alumni", "name, email address, phone number, company, designation, period and last role at JHS, message",
                    _item("handle_request", _CONTACT_LINE)),
    "feedback": _form("feedback", "your name and designation, client name, assignment details, ratings, references, testimonial",
                      _item("handle_request", _CONTACT_LINE),
                      _item("referees_permission", "I have each referee's permission to share their details with JHS, "
                                                   "and I understand JHS will tell them it holds those details.", required=False),
                      _item("publish_testimonial", "JHS may publish my testimonial with my name and designation "
                                                   "[Legal to state where it may appear].", required=False)),
    "appointment": _form("appointment", "name, mobile number, email address, city, speciality, partner, message",
                         _item("handle_request", _CONTACT_LINE)),
    "consultation_request": _form("consultation_request", "your account name and email address, the partner and the appointment type",
                                  _item("handle_request", _CONTACT_LINE)),
    "career_application": _form("career_application", "name, email address, phone number, location, qualification, experience, salary details, resume",
                                _item("handle_application", _CONTACT_LINE)),
    "resume_check": _form("resume_check", "the resume file you choose",
                          _item("check_resume", "I consent to JHS reading my resume to compare it with this vacancy.")),
    "signup": _form("signup", "first name, last name, email address, password (or your Google profile name, email and picture)",
                    _item("create_account", "I agree to the JHS Terms & Conditions and Privacy Policy."),
                    _item("publications", "Email me JHS publications and updates.", required=False)),
    "event_registration": _form("event_registration", "name, email address, phone number, organisation, designation, city",
                                _item("handle_registration", "I agree that JHS may contact me about this event and use these "
                                                             "details to manage my registration, as described in the Privacy Policy.")),
    "rights_request": _form("rights_request", "name, email address, phone number, the records concerned, your request",
                            _item("handle_request", _CONTACT_LINE)),
}

# The first message to a person whose details a client gave us as a referee. Sent only once Legal's
# wording replaces the placeholders below and `approved` is set to True; until then the admin panel refuses to send it.
REFEREE_NOTICE = {
    "version": "referee-notice-placeholder-1",
    "approved": False,
    "sections": [{"heading": heading, "text": _TODO} for heading in ("Why we hold it", "How long we keep it", "Your rights")],
}

CONSENT_VERSIONS = {notice["consent_version"] for notice in NOTICES.values()}

# ── translations ──────────────────────────────────────────────────────────────
CONTENT_DIR = Path(__file__).resolve().parent.parent / "content" / "notice_translations"
logger = logging.getLogger("consent")


def _problems(code: str, data: dict) -> list[str]:
    """Why a translation file cannot be used. Empty = fine."""
    found = []
    if data.get("language") != code:
        found.append(f'"language" must be "{code}"')
    if not isinstance(data.get("label"), str) or not data["label"].strip():
        found.append('"label" (the language\'s own name) is missing')
    for form_id, entry in (data.get("forms") or {}).items():
        english = NOTICES.get(form_id)
        if not english:
            found.append(f"{form_id}: no such form")
            continue
        if not entry.get("notice_version") or not entry.get("consent_version"):
            found.append(f"{form_id}: notice_version and consent_version are required")
        elif entry["notice_version"] == english["notice_version"] or entry["consent_version"] == english["consent_version"]:
            found.append(f"{form_id}: the versions must differ from the English ones")
        if len(entry.get("notice") or []) != len(english["notice"]) or not all(p.get("heading") and p.get("text") for p in entry.get("notice") or []):
            found.append(f"{form_id}: the notice needs all {len(english['notice'])} sections, each with a heading and text")
        if set(entry.get("items") or {}) != {i["id"] for i in english["items"]} or not all((entry.get("items") or {}).values()):
            found.append(f"{form_id}: the consent lines must be exactly {sorted(i['id'] for i in english['items'])}")
    return found


def load_translations(directory: Path = CONTENT_DIR) -> dict:
    """{"languages": {...}, "availability_statement": str, "forms": {form_id: {code: entry}}} from the content files."""
    registry = json.loads((directory / "languages.json").read_text(encoding="utf-8"))
    languages = {item["code"]: item["label"] for item in registry["languages"]}
    forms: dict[str, dict] = {}
    for path in sorted(directory.glob("*.json")):
        if path.name == "languages.json":
            continue
        code = path.stem
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            problems = _problems(code, data)
        except Exception as exc:   # a broken file must not take the website down; it is simply not used
            data, problems = {}, [f"cannot be read: {exc}"]
        if problems:
            logger.error("NOTICE TRANSLATION NOT USED: %s: %s", path.name, "; ".join(problems))
            continue
        if not data.get("approved"):
            continue
        languages[code] = data["label"]
        for form_id, entry in data["forms"].items():
            forms.setdefault(form_id, {})[code] = entry
    return {"languages": languages, "availability_statement": registry.get("availability_statement", _TODO), "forms": forms}


_T = load_translations()
LANGUAGES: dict[str, str] = _T["languages"]
AVAILABILITY_STATEMENT: str = _T["availability_statement"]
TRANSLATIONS: dict[str, dict] = _T["forms"]
CONSENT_VERSIONS |= {entry["consent_version"] for per_form in TRANSLATIONS.values() for entry in per_form.values()}


def public_notices() -> dict:
    """What the website is given: each English notice, the translations that exist for it, and the languages to offer."""
    out = {}
    for form_id, notice in NOTICES.items():
        translations = {}
        for code, entry in TRANSLATIONS.get(form_id, {}).items():
            translations[code] = {"notice_version": entry["notice_version"], "consent_version": entry["consent_version"],
                                  "notice": entry["notice"], "items": entry["items"]}
        out[form_id] = {**notice, "translations": translations,
                        "languages": [{"code": "en", "label": "English", "available": True}]
                        + [{"code": code, "label": label, "available": code in translations} for code, label in LANGUAGES.items()]}
    return out


def _resolve(form_id: str, notice_version: Optional[str], consent_version: Optional[str]):
    """(language, notice, consent line labels) for the versions the visitor was shown; None if they match nothing current."""
    notice = NOTICES[form_id]
    if notice_version == notice["notice_version"] and consent_version == notice["consent_version"]:
        return "en", notice["notice"], {i["id"]: i["label"] for i in notice["items"]}
    for code, entry in TRANSLATIONS.get(form_id, {}).items():
        if notice_version == entry["notice_version"] and consent_version == entry["consent_version"]:
            return code, entry["notice"], dict(entry["items"])
    return None

_OUT_OF_DATE = "This page is out of date. Please refresh it and try again."


def enabled() -> bool:
    return settings.consent_notices_enabled


async def refuse_new_person(collection: str, email: str) -> None:
    """For sign-ins that have no notice step: people already known may continue, new ones are not created."""
    if enabled() and not await get_database()[collection].find_one({"email": email}):
        raise HTTPException(403, "Please create your account on the website first.")


def require(form_id: str, notice_version: Optional[str], consent_version: Optional[str], items: Optional[list]) -> None:
    """Call before saving a submission. With the switch off this accepts what the old forms send."""
    if not enabled():
        return
    notice = NOTICES[form_id]
    shown = _resolve(form_id, notice_version, consent_version)
    if not shown:
        raise HTTPException(422, _OUT_OF_DATE)
    given = set(items or [])
    if given - {item["id"] for item in notice["items"]}:
        raise HTTPException(422, _OUT_OF_DATE)
    for item in notice["items"]:
        if item["required"] and item["id"] not in given:
            raise HTTPException(422, f"Please tick: {shown[2][item['id']]}")


def proof(form_id: str, notice_version: Optional[str], consent_version: Optional[str], items: Optional[list]) -> Optional[dict]:
    """What to store with a consent record when the visitor was shown the current notice; else None."""
    notice = NOTICES.get(form_id)
    shown = _resolve(form_id, notice_version, consent_version) if notice else None
    if not shown:
        return None
    language, sections, labels = shown
    given = set(items or [])
    return {
        "purposes_agreed": [i["id"] for i in notice["items"] if i["id"] in given],
        "purposes_refused": [i["id"] for i in notice["items"] if i["id"] not in given],
        "notice_version": notice_version,
        "notice_language": language,    # the language of the words the person actually saw and ticked
        "notice_text": "\n".join(f"{part['heading']}: {part['text']}" for part in sections),
        "consent_text_version": consent_version,
        "consent_text": " ".join(labels[i["id"]] for i in notice["items"] if i["id"] in given),
    }
