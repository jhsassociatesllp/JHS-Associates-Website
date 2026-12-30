import logging
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from app.controllers import notify as notify_ctrl
from app.auth.deps import require_roles
from app.schemas.admin import AdminInDB, AdminRole
from fastapi.responses import Response, StreamingResponse
from app.auth.deps import get_current_user
from app.controllers import activity as activity_ctrl
from app.schemas.whitepaper import WhitePaperCreate, WhitePaperUpdate, WhitePaperResponse
from app.controllers import whitepaper as whitepaper_ctrl
from app.utils.http import content_disposition
from app.utils.pdf_text import cached_text
from io import BytesIO
from typing import Optional

content_admin = require_roles([AdminRole.SUPER_ADMIN, AdminRole.ADMIN])

router = APIRouter(prefix="/whitepapers", tags=["White Papers"])


# ── Static sub-paths MUST come before /{whitepaper_id} ──────────────────────────

@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def add_whitepaper(
    title: str = Form(...),
    short_description: str = Form(...),
    pdf: UploadFile = File(...),
    image: Optional[UploadFile] = File(None),
    current_admin: AdminInDB = Depends(content_admin),
):
    """Upload a new white paper with a PDF and optional cover image (stored in GridFS)."""
    try:
        pdf_content = await pdf.read()
        pdf_id = await whitepaper_ctrl.upload_pdf_to_gridfs(
            pdf_content,
            pdf.filename or "document.pdf"
        )

        image_id = None
        if image and image.filename:
            image_content = await image.read()
            image_id = await whitepaper_ctrl.upload_image_to_gridfs(
                image_content,
                image.filename,
                image.content_type
            )

        whitepaper_data = WhitePaperCreate(
            title=title,
            short_description=short_description,
            pdf_id=pdf_id,
            image_id=image_id
        )
        created = await whitepaper_ctrl.create_whitepaper(whitepaper_data)
        await notify_ctrl.queue_content("white_paper", created.get("id"), created.get("title"), created.get("short_description"))   # emails subscribers after the cancel window
        return {"message": "White paper created successfully", "whitepaper": created}
    except HTTPException:
        raise
    except Exception:
        logging.getLogger("api").exception("request failed")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/pdf/{pdf_id}")
async def get_pdf(pdf_id: str, user: dict = Depends(get_current_user)):
    """Stream PDF from GridFS. Requires sign-in; logs a download activity row."""
    try:
        content, filename, _ = await whitepaper_ctrl.get_file_from_gridfs(pdf_id)
        title = await whitepaper_ctrl.get_title_by_pdf_id(pdf_id)
        await activity_ctrl.log_download(user, "whitepaper", pdf_id, title or filename)
        return Response(
            content=content,
            media_type="application/pdf",
            headers={"Content-Disposition": content_disposition(filename),
                     "Cache-Control": "public, max-age=86400"}
        )
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=404, detail="PDF not found")


@router.get("/image/{image_id}")
async def get_image(image_id: str):
    """Stream cover image from GridFS."""
    try:
        content, filename, content_type = await whitepaper_ctrl.get_file_from_gridfs(image_id)
        return StreamingResponse(
            BytesIO(content),
            media_type=content_type,
            headers={"Content-Disposition": content_disposition(filename),
                     "Cache-Control": "public, max-age=86400"}
        )
    except Exception:
        raise HTTPException(status_code=404, detail="Image not found")


@router.get("/")
async def list_whitepapers():
    """Return all white papers sorted by newest first."""
    try:
        return await whitepaper_ctrl.get_all_whitepapers()
    except HTTPException:
        raise
    except Exception:
        logging.getLogger("api").exception("request failed")
        raise HTTPException(status_code=500, detail="Internal server error")


# ── Dynamic paths AFTER all static ones ──────────────────────────────────────

@router.get("/{whitepaper_id}")
async def get_whitepaper(whitepaper_id: str):
    whitepaper = await whitepaper_ctrl.get_whitepaper_by_id(whitepaper_id)
    if not whitepaper:
        raise HTTPException(status_code=404, detail="White paper not found")
    return whitepaper


@router.get("/{whitepaper_id}/text")
async def get_whitepaper_text(whitepaper_id: str, response: Response, user: dict = Depends(get_current_user)):
    """The words inside the white paper's PDF, for reading on the website. Same sign-in rule as the PDF."""
    try:
        whitepaper = await whitepaper_ctrl.get_whitepaper_by_id(whitepaper_id)
        if not whitepaper:
            raise HTTPException(status_code=404, detail="White paper not found")
        pdf_id = whitepaper["pdf_id"]
        text = await cached_text(pdf_id, whitepaper_ctrl.get_file_from_gridfs)
        # recorded in the same way as opening the PDF
        await activity_ctrl.log_download(user, "whitepaper", pdf_id, whitepaper.get("title") or "White paper")
        response.headers["Cache-Control"] = "private, no-store"
        return {"text": text}
    except HTTPException:
        raise
    except Exception:
        logging.getLogger("api").exception("request failed")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.put("/{whitepaper_id}", status_code=status.HTTP_200_OK)
async def update_whitepaper(
    whitepaper_id: str,
    title: Optional[str] = Form(None),
    short_description: Optional[str] = Form(None),
    edited_by: str = Form(...),
    pdf: Optional[UploadFile] = File(None),
    image: Optional[UploadFile] = File(None),
    current_admin: AdminInDB = Depends(content_admin),
):
    edited_by = current_admin.email   # never trust the client for who edited
    """Update an existing white paper. Tracks edit history."""
    try:
        update_data = WhitePaperUpdate(edited_by=edited_by)

        if title:              update_data.title = title
        if short_description:  update_data.short_description = short_description

        if pdf and pdf.filename:
            pdf_bytes = await pdf.read()
            update_data.pdf_id = await whitepaper_ctrl.upload_pdf_to_gridfs(
                pdf_bytes, pdf.filename)

        if image and image.filename:
            image_bytes = await image.read()
            update_data.image_id = await whitepaper_ctrl.upload_image_to_gridfs(
                image_bytes, image.filename, image.content_type)

        updated = await whitepaper_ctrl.update_whitepaper(whitepaper_id, update_data)
        return {"message": "White paper updated successfully", "whitepaper": updated}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except HTTPException:
        raise
    except Exception:
        logging.getLogger("api").exception("request failed")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.delete("/{whitepaper_id}", status_code=status.HTTP_200_OK)
async def remove_whitepaper(whitepaper_id: str, current_admin: AdminInDB = Depends(content_admin)):
    deleted = await whitepaper_ctrl.delete_whitepaper(whitepaper_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="White paper not found")
    return {"message": "White paper deleted successfully"}
