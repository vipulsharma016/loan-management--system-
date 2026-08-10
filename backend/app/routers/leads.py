from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.bre_rule import BRERule
from app.models.lead import Lead
from app.schemas.lead import LeadCreate
from app.services.bre_engine import BREEngine
from app.services.credit_score import CreditScoreService


router = APIRouter(
    prefix="/api/leads",
    tags=["Leads"]
)


@router.post("")
def create_lead(
    lead: LeadCreate,
    db: Session = Depends(get_db)
):
    existing_lead = (
        db.query(Lead)
        .filter(
            Lead.mobile_number ==
            lead.mobile_number
        )
        .first()
    )

    if existing_lead:
        return {
            "message": "Lead already exists"
        }

    try:
        credit_score = (
            CreditScoreService.get_credit_score(
                full_name=lead.full_name,
                mobile_number=lead.mobile_number,
                date_of_birth=str(
                    lead.date_of_birth
                )
            )
        )

    except RuntimeError as exc:
        message = str(exc)

        if message == "No credit history found":
            raise HTTPException(
                status_code=422,
                detail=(
                    "No credit history found for this applicant."
                )
            )

        raise HTTPException(
            status_code=503,
            detail=(
                "Unable to fetch credit score. "
                "Please try again later."
            )
        )

    new_lead = Lead(
        full_name=lead.full_name,
        mobile_number=lead.mobile_number,
        email=lead.email,
        date_of_birth=lead.date_of_birth,
        city=lead.city,
        pincode=lead.pincode,
        loan_type=lead.loan_type,
        employment_type=lead.employment_type,
        monthly_income=lead.monthly_income,
        loan_amount=lead.loan_amount,
        property_value=lead.property_value,
        consent=lead.consent,
        credit_score=credit_score
    )

    rules = (
        db.query(BRERule)
        .filter(
            BRERule.is_active == True
        )
        .all()
    )

    bre_status, rejection_reasons = (
        BREEngine.evaluate(
            new_lead,
            rules
        )
    )

    new_lead.bre_status = bre_status

    new_lead.rejection_reasons = (
        "; ".join(rejection_reasons)
        if rejection_reasons
        else None
    )

    db.add(new_lead)
    db.commit()
    db.refresh(new_lead)

    return {
        "status": "success",
        "lead_id": new_lead.id,
        "credit_score":
            new_lead.credit_score,
        "bre_status":
            new_lead.bre_status,
        "rejection_reasons":
            rejection_reasons
    }