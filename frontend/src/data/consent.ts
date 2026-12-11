/**
 * Which consent wording the visitor ticked. It is sent with every form and kept in the
 * consent record. When a consent sentence changes, give it a new version here and add the
 * exact text under the same name in backend/app/utils/consent_texts.py.
 */
export const FORM_CONSENT_VERSION = 'form-2026-10'   // the checkbox in components/common/FormExtras.tsx
export const EVENT_CONSENT_VERSION = 'event-2026-10' // the checkbox in pages/EventDetail.tsx
export const SIGNUP_CONSENT_VERSION = 'signup-2026-10' // the checkbox in components/auth/AuthModal.tsx
