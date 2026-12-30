"""Run: python tests/test_whitepaper_text.py (no database needed).

The white paper, regulatory, newsletter and Reg-Watch pages read the words out of the PDF. Checks the paragraph joining, and that the words are only
given to a signed-in visitor.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app.auth.deps import get_current_user
from app.routes import newsletter, regulatory, regwatch, whitepaper
from app.utils.pdf_text import readable_text


def make_pdf(pages: list[list[str]]) -> bytes:
    """A tiny text PDF, one printed line per list entry."""
    objects = [b"<< /Type /Catalog /Pages 2 0 R >>", b"", b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"]
    kids = []
    for lines in pages:
        stream = b"BT /F1 11 Tf 14 TL 50 780 Td " + b" ".join(
            b"(" + l.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)").encode("latin-1") + b") Tj T*" for l in lines
        ) + b" ET"
        objects.append(b"<< /Length %d >>\nstream\n" % len(stream) + stream + b"\nendstream")
        objects.append(b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents %d 0 R >>" % len(objects))
        kids.append(b"%d 0 R" % len(objects))
    objects[1] = b"<< /Type /Pages /Kids [" + b" ".join(kids) + b"] /Count %d >>" % len(kids)
    out, offsets = bytearray(b"%PDF-1.4\n"), []
    for number, body in enumerate(objects, 1):
        offsets.append(len(out))
        out += b"%d 0 obj\n" % number + body + b"\nendobj\n"
    start = len(out)
    out += b"xref\n0 %d\n0000000000 65535 f \n" % (len(objects) + 1) + b"".join(b"%010d 00000 n \n" % o for o in offsets)
    out += b"trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF" % (len(objects) + 1, start)
    return bytes(out)


def test_lines_become_paragraphs_and_page_furniture_goes():
    page = lambda n, body: ["JHS White Paper", *body, f"Page {n} of 3"]
    text = readable_text(make_pdf([
        page(1, ["Background",
                 "The company traded branded goods for several years without the approval that the",
                 "law requires, and the matter came to light during a later review of its filings with",
                 "the regulator.",
                 "Key points",
                 "1. Approval is needed before the activity starts, not after it has already begun",
                 "2. Profit does not cure a breach"]),
        page(2, ["Boards should ask for proof of compliance rather than rely on a yearly statement",
                 "made by management, because the cost of a late discovery is far higher than that."]),
        page(3, ["Conclusion",
                 "A profitable business can still be a non-compliant one, and the two should be tested",
                 "separately by those charged with governance."]),
    ]))
    lines = [l for l in text.split("\n") if l]
    assert "JHS White Paper" not in text and "Page 1" not in text, text
    assert "Background" in lines and "Conclusion" in lines, lines
    assert any(l.startswith("The company traded") and l.endswith("the regulator.") for l in lines), lines
    assert "2. Profit does not cure a breach" in lines, lines


def test_picture_only_pdf_gives_no_text():
    assert readable_text(make_pdf([[]])) == ""


def test_text_route_needs_sign_in():
    for module in (whitepaper, regulatory, newsletter, regwatch):
        route = next(r for r in module.router.routes if r.path.endswith("_id}/text"))
        assert get_current_user in [d.call for d in route.dependant.dependencies], route.path


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
            print("ok -", name)
    print("ALL PASS")
