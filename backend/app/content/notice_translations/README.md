# Notice translations

One file per language, named `<code>.json` (for example `hi.json`), containing only text that Legal has approved.
Never put machine-translated text here. Add the language to `languages.json` as well.

```json
{
  "language": "hi",
  "label": "हिन्दी",
  "approved": true,
  "forms": {
    "contact": {
      "notice_version": "contact-notice-hi-1",
      "consent_version": "contact-consent-hi-1",
      "notice": [ {"heading": "...", "text": "..."} ],
      "items": { "handle_request": "..." }
    }
  }
}
```

Rules, checked on start-up and by `python tests/test_notice_languages.py`:
- `notice` has the same number of sections as the English notice, each with a heading and text.
- `items` has exactly the consent lines of the English form.
- The two versions are new names, different from the English ones.
- A file with `"approved": false`, or one that breaks a rule, is ignored (a broken one is logged as an error).
- A form without an entry here shows the English notice and the availability sentence from `languages.json`.
