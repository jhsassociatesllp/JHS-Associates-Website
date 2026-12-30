import logging
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from app.controllers import notify as notify_ctrl
from app.auth.deps import require_roles
from app.schemas.admin import AdminInDB, AdminRole
from fastapi.responses import Response, StreamingResponse
from app.auth.deps import get_current_user
from app.controllers import activity as activity_ctrl
from app.schemas.regulatory import RegulatoryCreate, RegulatoryUpdate, RegulatoryResponse
from app.controllers import regulatory as regulatory_ctrl
from app.utils.http import content_disposition
from app.utils.pdf_text import cached_text
from io import BytesIO
from typing import Optional

content_admin = require_roles([AdminRole.SUPER_ADMIN, AdminRole.ADMIN])

router = APIRouter(prefix="/regulatory", tags=["Regulatory"])


# ── Static sub-paths MUST come before /{regulatory_id} ──────────────────────────

@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def add_regulatory(
    title: str = Form(...),
    short_description: str = Form(...),
    pdf: UploadFile = File(...),
    image: Optional[UploadFile] = File(None),
    current_admin: AdminInDB = Depends(content_admin),
):
    """Upload a new regulatory document with a PDF and optional cover image (stored in GridFS)."""
    try:
        pdf_content = await pdf.read()
        pdf_id = await regulatory_ctrl.upload_pdf_to_gridfs(
            pdf_content,
            pdf.filename or "document.pdf"
        )

        image_id = None
        if image and image.filename:
            image_content = await image.read()
            image_id = await regulatory_ctrl.upload_image_to_gridfs(
                image_content,
                image.filename,
                image.content_type
            )

        regulatory_data = RegulatoryCreate(
            title=title,
            short_description=short_description,
            pdf_id=pdf_id,
            image_id=image_id
        )
        created = await regulatory_ctrl.create_regulatory(regulatory_data)
        await notify_ctrl.queue_content("regulatory", created.get("id"), created.get("title"), created.get("short_description"))   # emails subscribers after the cancel window
        return {"message": "Regulatory created successfully", "regulatory": created}
    except HTTPException:
        raise
    except Exception:
        logging.getLogger("api").exception("request failed")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/pdf/{pdf_id}")
async def get_pdf(pdf_id: str, user: dict = Depends(get_current_user)):
    """Stream PDF from GridFS. Requires sign-in; logs a download activity row."""
    try:
        content, filename, _ = await regulatory_ctrl.get_file_from_gridfs(pdf_id)
        title = await regulatory_ctrl.get_title_by_pdf_id(pdf_id)
        await activity_ctrl.log_download(user, "regulatory", pdf_id, title or filename)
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
        content, filename, content_type = await regulatory_ctrl.get_file_from_gridfs(image_id)
        return StreamingResponse(
            BytesIO(content),
            media_type=content_type,
            headers={"Content-Disposition": content_disposition(filename),
                     "Cache-Control": "public, max-age=86400"}
        )
    except Exception:
        raise HTTPException(status_code=404, detail="Image not found")


@router.get("/")
async def list_regulatory():
    """Return all regulatory documents sorted by newest first."""
    try:
        return await regulatory_ctrl.get_all_regulatory()
    except HTTPException:
        raise
    except Exception:
        logging.getLogger("api").exception("request failed")
        raise HTTPException(status_code=500, detail="Internal server error")


# ── Dynamic paths AFTER all static ones ──────────────────────────────────────

@router.get("/{regulatory_id}")
async def get_regulatory(regulatory_id: str):
    regulatory = await regulatory_ctrl.get_regulatory_by_id(regulatory_id)
    if not regulatory:
        raise HTTPException(status_code=404, detail="Regulatory not found")
    return regulatory


@router.get("/{regulatory_id}/text")
async def get_regulatory_text(regulatory_id: str, response: Response, user: dict = Depends(get_current_user)):
    """The words inside the PDF, for reading on the website. Same sign-in rule as the PDF."""
    try:
        item = await regulatory_ctrl.get_regulatory_by_id(regulatory_id)
        if not item:
            raise HTTPException(status_code=404, detail="Regulatory document not found")
        text = await cached_text(item["pdf_id"], regulatory_ctrl.get_file_from_gridfs)
        # recorded in the same way as opening the PDF
        await activity_ctrl.log_download(user, "regulatory", item["pdf_id"], item.get("title") or "Regulatory document")
        response.headers["Cache-Control"] = "private, no-store"
        return {"text": text}
    except HTTPException:
        raise
    except Exception:
        logging.getLogger("api").exception("request failed")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.put("/{regulatory_id}", status_code=status.HTTP_200_OK)
async def update_regulatory(
    regulatory_id: str,
    title: Optional[str] = Form(None),
    short_description: Optional[str] = Form(None),
    edited_by: str = Form(...),
    pdf: Optional[UploadFile] = File(None),
    image: Optional[UploadFile] = File(None),
    current_admin: AdminInDB = Depends(content_admin),
):
    edited_by = current_admin.email   # never trust the client for who edited
    """Update an existing regulatory document. Tracks edit history."""
    try:
        update_data = RegulatoryUpdate(edited_by=edited_by)

        if title:              update_data.title = title
        if short_description:  update_data.short_description = short_description

        if pdf and pdf.filename:
            pdf_bytes = await pdf.read()
            update_data.pdf_id = await regulatory_ctrl.upload_pdf_to_gridfs(
                pdf_bytes, pdf.filename)

        if image and image.filename:
            image_bytes = await image.read()
            update_data.image_id = await regulatory_ctrl.upload_image_to_gridfs(
                image_bytes, image.filename, image.content_type)

        updated = await regulatory_ctrl.update_regulatory(regulatory_id, update_data)
        return {"message": "Regulatory updated successfully", "regulatory": updated}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except HTTPException:
        raise
    except Exception:
        logging.getLogger("api").exception("request failed")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.delete("/{regulatory_id}", status_code=status.HTTP_200_OK)
async def remove_regulatory(regulatory_id: str, current_admin: AdminInDB = Depends(content_admin)):
    deleted = await regulatory_ctrl.delete_regulatory(regulatory_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Regulatory not found")
    return {"message": "Regulatory deleted successfully"}
