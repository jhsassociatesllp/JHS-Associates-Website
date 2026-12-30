"""Turns a PDF into plain text that reads well on a web page.

A PDF only knows where each printed line sits, so lines are joined back into
paragraphs here. Words are never changed; repeated page headers, footers and
page numbers are left out.
"""
import logging
import re
from collections import Counter
from io import BytesIO

from fastapi.concurrency import run_in_threadpool
from pypdf import PdfReader

MAX_PAGES = 80

_cache: dict[str, str] = {}   # a stored PDF never changes (a new upload gets a new id)

PAGE_NUMBER = re.compile(r"^(page\s*)?\d{1,3}(\s*(of|/|\|)\s*\d{1,3})?$", re.I)
LIST_START = re.compile(r"^([•●▪◦➢✓✔]|[–—*·o-]\s|\(?(\d{1,2}|[a-z]|[ivx]{1,5})[.)]\s)")
NUMBERED_ROW = re.compile(r"^\d{1,3}\s+[A-Z]")   # table rows such as "3 Company Law"
BULLET_ALONE = re.compile(r"^[•●▪◦➢✓✔–—*·o-]$")
SENTENCE_END = (".", "!", "?", ":", "”", '"')


def _page_lines(data: bytes) -> list[list[str]]:
    reader = PdfReader(BytesIO(data), strict=False)
    pages = []
    for page in reader.pages[:MAX_PAGES]:
        raw = (page.extract_text() or "").replace("\u00a0", " ")
        pages.append([line for line in (" ".join(l.split()) for l in raw.split("\n")) if line])
    return pages


def _without_headers_and_footers(pages: list[list[str]]) -> list[str]:
    def shape(line: str) -> str:
        return re.sub(r"\d+", "#", line.lower())

    # a line near the top or bottom of most pages is a running header or footer
    seen = Counter()
    for lines in pages:
        seen.update({shape(l) for l in lines[:3] + lines[-3:]})
    repeated = {s for s, n in seen.items() if len(pages) >= 3 and n >= len(pages) * 0.6}

    kept = []
    for lines in pages:
        for i, line in enumerate(lines):
            at_edge = i < 3 or i >= len(lines) - 3
            if PAGE_NUMBER.match(line) or (at_edge and shape(line) in repeated):
                continue
            kept.append(line)
    return kept


def _join_lines(lines: list[str]) -> str:
    if not lines:
        return ""
    lengths = sorted(len(l) for l in lines)
    full = max(lengths[int(len(lengths) * 0.75)], 40)   # length of a full printed line

    out: list[str] = []
    buffer = ""

    def looks_like_heading(line: str) -> bool:
        return bool(line) and len(line) < full * 0.7 and not line[0].islower() and not line.endswith(SENTENCE_END + (",", ";", "-", "&"))

    def flush():
        nonlocal buffer
        if buffer:
            out.append(buffer)
            buffer = ""

    for i, line in enumerate(lines):
        nxt = lines[i + 1] if i + 1 < len(lines) else ""
        starts_list = bool(LIST_START.match(line))
        if starts_list:
            flush()
        if not buffer:
            buffer = line
        elif buffer.endswith("-") or BULLET_ALONE.match(buffer):
            buffer += line if buffer.endswith("-") and not BULLET_ALONE.match(buffer) else " " + line
        else:
            buffer += " " + line

        if BULLET_ALONE.match(buffer) or not nxt:
            continue
        if LIST_START.match(nxt) or (NUMBERED_ROW.match(nxt) and NUMBERED_ROW.match(buffer)):
            flush()
            continue
        if nxt[0].islower():
            continue
        ends = line.endswith(SENTENCE_END)
        if looks_like_heading(line):
            # a short line with no full stop: a heading (or the end of one)
            if buffer == line:
                buffer = ""
                out.extend(["", line, ""])
            else:
                flush()
        elif ends and (len(line) < full * 0.85 or looks_like_heading(nxt)):
            flush()
    flush()

    return re.sub(r"\n{3,}", "\n\n", "\n".join(out)).strip()


def readable_text(data: bytes) -> str:
    """The PDF's text as one line per paragraph. Empty for scanned or picture-only PDFs."""
    return _join_lines(_without_headers_and_footers(_page_lines(data)))


async def cached_text(pdf_id: str, load) -> str:
    """readable_text of a stored PDF, worked out once. `load(pdf_id)` returns (bytes, filename, content type)."""
    if pdf_id not in _cache:
        content = (await load(pdf_id))[0]
        try:
            _cache[pdf_id] = await run_in_threadpool(readable_text, content)
        except Exception:
            logging.getLogger("api").warning("no readable text in PDF %s", pdf_id, exc_info=True)
            _cache[pdf_id] = ""
    return _cache[pdf_id]
