"""
How long each kind of record is kept, taken from the table in section 3.2 of the Privacy Policy.

This is data, not code: change a period only with Legal's approval, together with the Policy.
tests/test_privacy_tools.py fails if the two ever say different things.
"""

NOTICE_HOURS = 48   # the person is told at least this long before their record is erased

RULES = {
    "enquiries": {
        "label": "Website enquiries",
        "policy_purpose": "Website enquiries / contact & callback requests",
        "policy_period": "Until query resolved, plus 1 year",
        "days": 365,
        "notice": True,
    },
    "applications": {
        "label": "Job applications (not selected)",
        "policy_purpose": "Recruitment & employment (incl. HR/legal drafting)",
        "policy_period": "Unsuccessful candidates: 1 year; Employees: employment + 8 years post-separation",
        "days": 365,
        "notice": True,
    },
    "grievances": {
        "label": "Rights requests and grievances",
        "policy_purpose": "Legal proceedings & grievance redressal",
        "policy_period": "3 years from resolution, or until conclusion of proceedings",
        "days": 3 * 365,
        "notice": False,
    },
}

# collection: (rule, statuses that mean "finished", field holding the date it finished, field holding the email)
SOURCES = {
    "contact_us": ("enquiries", set(), "resolved_at", "email"),   # no status: marked resolved on the Retention page
    "proposals": ("enquiries", {"closed"}, "updated_at", "email"),
    "appointments": ("enquiries", {"completed", "cancelled"}, "updated_at", "email"),
    "consultation_requests": ("enquiries", {"completed", "cancelled"}, "updated_at", "user_email"),
    "career_applications": ("applications", {"rejected"}, "updated_at", "email"),
    "rights_requests": ("grievances", {"closed"}, "closed_at", "email"),
}

# Held by the website but with no period in the Policy's table: never erased automatically, Legal to decide.
NO_RULE = {
    "alumni": ("Alumni", "email"),
    "feedback": ("Client feedback", None),
    "event_registrations": ("Event registrations", "email"),
    "users": ("Website accounts", "email"),
    "user_activity": ("Download history", "user_email"),
}

# Deliberately outside the engine.
# Proof of consent: kept for at least as long as the related data is used, plus a further period that
# Legal specifies. That period has not been given yet, so nothing erases these records. Any later
# clean-up must never remove a record while the data it relates to is still held.
ALWAYS_KEPT = {
    "consent_records": "Proof of consent",
    "deletion_log": "Record of what was erased",
    "admin_audit_log": "Admin activity log (kept 400 days)",
}
