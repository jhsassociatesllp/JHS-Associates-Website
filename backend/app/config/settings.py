# from pydantic_settings import BaseSettings

# class Settings(BaseSettings):
#     mongodb_url: str
#     database_name: str = "JHS_website"

#     class Config:  
#         env_file = ".env"

# settings = Settings()

from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# Anchored to this file's location (backend/app/config/settings.py -> backend/)
# rather than left relative, so .env still loads correctly no matter what
# working directory the server is launched from (a relative path here only
# resolves when the process happens to be started from inside backend/).
BACKEND_DIR = Path(__file__).resolve().parent.parent.parent


class Settings(BaseSettings):
    mongodb_url: str = "mongodb://localhost:27017/"
    database_name: str = "JHS_website"

    # Brevo (Sendinblue) email configuration — kept for rollback only, no
    # longer used by email_service.py (see smtp_* below, which is active).
    brevo_api_key: str = ""
    hr_notification_email: str = "hr@jhsassociates.in"
    # Contact Us and Request for Proposal submissions are routed here.
    connect_notification_email: str = "connect@jhsassociates.in"
    # Appointment / consultation bookings (Book Appointment page and the partner
    # cards' Book Appointment button) are routed here instead of the HR inbox.
    appointment_notification_email: str = "connect@jhsassociates.in"
    sender_email: str = ""   # set SENDER_EMAIL; empty = use the SMTP login
    sender_name: str = "JHS"

    # Outlook / Microsoft 365 SMTP configuration.
    # smtp_username/smtp_password are the mailbox credentials that send the
    # mail (an App Password if MFA is on). sender_email should normally
    # match smtp_username unless a send-as alias is configured on that
    # mailbox — Microsoft may otherwise reject or rewrite the From address.
    smtp_host: str = "smtp.office365.com"
    smtp_port: int = 587
    smtp_username: str = ""   # set SMTP_USERNAME (GitHub secret)
    smtp_password: str = ""

    # Microsoft Graph (preferred way to send): an app registration with the Mail.Send permission
    # sends as graph_sender over HTTPS. When all four are set, mail goes through Graph and SMTP above
    # is only the fallback. Set the GitHub secrets GRAPH_TENANT_ID / GRAPH_CLIENT_ID / GRAPH_CLIENT_SECRET / GRAPH_SENDER.
    graph_tenant_id: str = ""
    graph_client_id: str = ""
    graph_client_secret: str = ""
    graph_sender: str = ""

    @field_validator("graph_tenant_id", "graph_client_id", "graph_client_secret", "graph_sender",
                     "smtp_username", "smtp_password", "sender_email", mode="after")
    @classmethod
    def _strip_pasted_whitespace(cls, v: str) -> str:
        """A secret pasted into GitHub often carries a trailing space or line break, which silently breaks the login."""
        return v.strip() if isinstance(v, str) else v

    # Signs admin / user JWTs and hashes visitor IPs. REQUIRED in every
    # environment (generate with: python -c "import secrets;print(secrets.token_urlsafe(64))").
    secret_key: str = ""
    # Set REQUIRE_SECRET_KEY=1 (in GitHub / the server environment) once SECRET_KEY is configured: the app then REFUSES
    # to start without a real key instead of using a random one (which would log everyone out on every restart).
    require_secret_key: bool = False
    # Separate secret for hashing visitor IPs (falls back to secret_key when empty).
    ip_hash_salt: str = ""

    # Rate limits (see app/utils/ratelimit.py). Defaults suit a team of admins; raise them only if real users are being slowed down.
    rate_limit_enabled: bool = True
    rate_limit_ip_per_min: int = 900             # any API call from one visitor address
    rate_limit_admin_per_min: int = 300          # any call made with one admin login
    rate_limit_admin_write_per_min: int = 120    # changes (POST / PUT / PATCH / DELETE) with one admin login
    rate_limit_export_per_5min: int = 12         # Excel / ZIP downloads with one admin login
    rate_limit_refused_per_5min: int = 60        # refused (401 / 403) requests from one address before it is paused

    # production | staging | development. API docs are only served in development.
    app_env: str = "production"
    # Comma-separated list of browser origins allowed to call the API cross-site.
    cors_origins: str = (
        "https://jhsassociates.in,https://www.jhsassociates.in,https://staging.jhsassociates.in,"
        "https://admin.jhsassociates.in,https://staging-admin.jhsassociates.in"
    )

    # Public address of the website (used for the links inside notification emails).
    site_url: str = "https://jhsassociates.in"
    # Background sender for "new insight" emails. Turn off on a computer that shares the live database.
    notify_worker_enabled: bool = True

    # Daily report to the Founder (yesterday's résumés, contacts, proposals, appointments, feedback ...).
    # OFF by default so a laptop that shares the live database never emails the Founder: switch it on only on the server.
    daily_report_enabled: bool = False
    daily_report_recipients: str = "vasu.gadde@jhsassociates.in"   # comma-separated
    daily_report_cc: str = ""                                        # comma-separated; when set, one mail goes To + CC
    daily_report_hour: int = 10                                      # Indian time (IST), 0-23

    # Privacy tools (DPDP Act): the public rights / grievance form and "my account data".
    # On for staging; switch on for the live site once Legal has approved the response times and wording.
    privacy_tools_enabled: bool = False
    grievance_officer_email: str = "maaz.quraishi@jhsassociates.in"   # as published in the Privacy Policy, section 14
    rights_response_days: int = 90                                      # the Policy's published figure
    # Automatic erasure at the end of the retention periods. OFF: nothing is ever deleted until this is switched on.
    retention_erasure_enabled: bool = False
    # Notice panel and separate consent ticks on every form. Keep false on the live site until the wording is approved.
    consent_notices_enabled: bool = False

    # MSG91 SMS (mobile OTP for appointment booking). Template id + auth key from MSG91.
    msg91_auth_key: str = ""
    msg91_template_id: str = ""

    # Google Sign-In (career applicants + consulting appointment requests).
    # Create an OAuth 2.0 Client ID (Web application) in Google Cloud Console
    # and add this site's origin under "Authorized JavaScript origins".
    google_client_id: str = ""

    # Cloudflare Turnstile (bot check on public forms). Leave empty to switch it off.
    turnstile_secret: str = ""

    model_config = SettingsConfigDict(
        env_file=str(BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()