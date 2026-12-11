"""
The exact consent wording each version of the website showed.

NEVER edit or delete an entry: an old consent record points at it. When the wording changes
(for example when Legal's text pack arrives), add a new version here and use the same version
name in frontend/src/data/consent.ts.
"""
from typing import Optional

CONSENT_TEXTS = {
    # Contact, Proposal, Feedback, Alumni, Book Appointment, Careers application
    "form-2026-10": "I agree to the Privacy Policy and consent to JHS contacting me about this request.",
    # Event registration
    "event-2026-10": (
        "I agree that JHS may contact me about this event and use these details to manage my registration, "
        "as described in the Privacy Policy."
    ),
    # Create account
    "signup-2026-10": "I agree to the JHS Terms & Conditions and Privacy Policy.",
}

# What the one tick on each form covers (the forms do not yet offer separate purposes).
FORM_PURPOSES = {
    "signup": ["terms_and_privacy_policy"],
    "event_registration": ["privacy_policy_and_event_contact"],
}
DEFAULT_PURPOSES = ["privacy_policy_and_contact"]


def check_consent_version(value: Optional[str]) -> Optional[str]:
    """Refuses a version this server does not know. A missing one is allowed (a page opened before the release)."""
    from app.utils.consent_notices import CONSENT_VERSIONS
    if value and value not in CONSENT_TEXTS and value not in CONSENT_VERSIONS:
        raise ValueError("This page is out of date. Please refresh it and try again.")
    return value or None
