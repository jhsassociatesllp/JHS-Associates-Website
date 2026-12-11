from fastapi import APIRouter, HTTPException, Request, status, Depends
from app.schemas.feedback import FeedbackCreate, FeedbackResponse
from app.utils import consent_notices
from app.controllers import consent_record
from app.controllers.feedback import create_feedback, get_all_feedbacks, get_feedback_by_id, delete_feedback
from app.auth.deps import require_roles
from app.schemas.admin import AdminRole
from typing import List
from app.utils.validation import guard_form
from app.controllers import referee
from app.schemas.feedback import RefereeObjection
from app.utils.netutil import client_ip, throttle

hr_access = require_roles([AdminRole.SUPER_ADMIN, AdminRole.HR_ADMIN])

router = APIRouter(prefix="/feedback", tags=["Feedback"])

# Public endpoint - anyone can submit feedback
@router.post("/", response_model=FeedbackResponse, status_code=status.HTTP_201_CREATED)
async def submit_feedback(request: Request, feedback: FeedbackCreate):
    await guard_form(request, feedback, "feedback", per_hour=10, per_minute=3, dup=feedback.name + feedback.client_name)
    consent_notices.require("feedback", feedback.notice_version, feedback.consent_version, feedback.consent_items)
    # Referees are other people: the submitter must confirm they may share those details
    if consent_notices.enabled() and any(referee.is_filled(r.model_dump()) for r in feedback.references)             and "referees_permission" not in (feedback.consent_items or []):
        raise HTTPException(status_code=422, detail="Please confirm you have your referees' permission, or remove their details.")
    try:
        result = await create_feedback(feedback)
        await consent_record.record(request, "feedback", result, name=feedback.name, email=None,
                                    consent_version=feedback.consent_version, notice_version=feedback.notice_version, consent_items=feedback.consent_items)
        return result
    except Exception as e:
        print(f"Error submitting feedback: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to submit feedback"
        )

# Public: the link in the notice sent to a referee. The token in it is the only proof needed.
@router.post("/referee-objection")
async def referee_objection(request: Request, data: RefereeObjection):
    throttle(f"referee:object:{client_ip(request)}", 600, 20)
    try:
        await referee.object_to_holding(data.feedback_id, data.ref_id, data.token)
    except referee.RefereeError as exc:
        raise HTTPException(exc.status_code, exc.detail)
    return {"erased": True}


# Protected: send the privacy notice to one referee, before the firm first uses their details
@router.post("/{feedback_id}/references/{ref_id}/notice")
async def send_referee_notice(feedback_id: str, ref_id: str, current_admin = Depends(hr_access)):
    try:
        await referee.send_notice(feedback_id, ref_id, current_admin.email)
    except referee.RefereeError as exc:
        raise HTTPException(exc.status_code, exc.detail)
    return {"sent": True}


# Protected endpoint - only admin can view all feedbacks
@router.get("/", response_model=List[FeedbackResponse])
async def list_feedbacks(current_admin = Depends(hr_access)):
    try:
        feedbacks = await get_all_feedbacks()
        return feedbacks
    except Exception as e:
        print(f"Error retrieving feedbacks: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve feedbacks"
        )

# Protected endpoint - get single feedback
@router.get("/{feedback_id}", response_model=FeedbackResponse)
async def get_feedback(feedback_id: str, current_admin = Depends(hr_access)):
    try:
        feedback = await get_feedback_by_id(feedback_id)
        if not feedback:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Feedback not found"
            )
        return feedback
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error retrieving feedback: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve feedback"
        )

# Protected endpoint - delete feedback
@router.delete("/{feedback_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_feedback(feedback_id: str, current_admin = Depends(hr_access)):
    try:
        success = await delete_feedback(feedback_id)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Feedback not found"
            )
        return None
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error deleting feedback: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete feedback"
        )
