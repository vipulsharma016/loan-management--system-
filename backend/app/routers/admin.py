from datetime import datetime
from io import BytesIO

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from openpyxl import Workbook
from openpyxl.styles import Font
from openpyxl.utils import get_column_letter
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_admin
from app.models.admin import Admin
from app.models.bre_rule import BRERule
from app.models.lead import Lead
from app.schemas.bre_rule import BRERuleCreate, BRERuleUpdate


router = APIRouter(
    prefix="/api/admin",
    tags=["Admin"]
)


def make_excel_datetime(value):
    if value is None:
        return None

    if value.tzinfo is not None:
        return value.replace(tzinfo=None)

    return value


@router.get("/leads")
def get_leads(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    leads = (
        db.query(Lead)
        .order_by(Lead.created_at.desc())
        .all()
    )

    return {
        "total": len(leads),
        "leads": leads
    }


@router.get("/leads/export")
def export_leads(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    leads = (
        db.query(Lead)
        .order_by(Lead.created_at.desc())
        .all()
    )

    workbook = Workbook()
    worksheet = workbook.active
    worksheet.title = "Leads"

    headers = [
        "Lead ID",
        "Full Name",
        "Mobile Number",
        "Email",
        "Date of Birth",
        "City",
        "Pincode",
        "Loan Type",
        "Employment Type",
        "Monthly Income",
        "Loan Amount",
        "Property Value",
        "Credit Score",
        "BRE Status",
        "Rejection Reasons",
        "Consent",
        "Created At",
        "Updated At",
    ]

    worksheet.append(headers)

    for cell in worksheet[1]:
        cell.font = Font(bold=True)

    worksheet.freeze_panes = "A2"

    for lead in leads:
        worksheet.append([
            lead.id,
            lead.full_name,
            lead.mobile_number,
            lead.email,
            lead.date_of_birth,
            lead.city,
            lead.pincode,
            lead.loan_type,
            lead.employment_type,
            float(lead.monthly_income)
            if lead.monthly_income is not None
            else None,
            float(lead.loan_amount)
            if lead.loan_amount is not None
            else None,
            float(lead.property_value)
            if lead.property_value is not None
            else None,
            lead.credit_score,
            lead.bre_status,
            lead.rejection_reasons,
            "Yes" if lead.consent else "No",
            make_excel_datetime(lead.created_at),
            make_excel_datetime(lead.updated_at),
        ])

    for cell in worksheet["J"][1:]:
        cell.number_format = '₹#,##0.00'

    for cell in worksheet["K"][1:]:
        cell.number_format = '₹#,##0.00'

    for cell in worksheet["L"][1:]:
        cell.number_format = '₹#,##0.00'

    for cell in worksheet["Q"][1:]:
        cell.number_format = "DD-MM-YYYY HH:MM"

    for cell in worksheet["R"][1:]:
        cell.number_format = "DD-MM-YYYY HH:MM"

    for column_cells in worksheet.columns:
        max_length = 0

        column_letter = get_column_letter(
            column_cells[0].column
        )

        for cell in column_cells:
            try:
                cell_length = (
                    len(str(cell.value))
                    if cell.value is not None
                    else 0
                )

                max_length = max(
                    max_length,
                    cell_length
                )
            except Exception:
                pass

        worksheet.column_dimensions[
            column_letter
        ].width = min(
            max_length + 3,
            40
        )

    file_stream = BytesIO()

    workbook.save(file_stream)

    file_stream.seek(0)

    filename = (
        f"loan_leads_"
        f"{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        f".xlsx"
    )

    return StreamingResponse(
        file_stream,
        media_type=(
            "application/vnd.openxmlformats-officedocument."
            "spreadsheetml.sheet"
        ),
        headers={
            "Content-Disposition":
                f'attachment; filename="{filename}"'
        }
    )


@router.get("/leads/{lead_id}")
def get_lead(
    lead_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    lead = (
        db.query(Lead)
        .filter(Lead.id == lead_id)
        .first()
    )

    if lead is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found"
        )

    return lead


@router.delete("/leads/{lead_id}")
def delete_lead(
    lead_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    lead = (
        db.query(Lead)
        .filter(Lead.id == lead_id)
        .first()
    )

    if lead is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found"
        )

    db.delete(lead)
    db.commit()

    return {
        "message": "Lead deleted successfully"
    }


@router.get("/bre-rules")
def get_bre_rules(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    rules = (
        db.query(BRERule)
        .order_by(BRERule.id.asc())
        .all()
    )

    return {
        "total": len(rules),
        "rules": rules
    }


@router.post("/bre-rules")
def create_bre_rule(
    rule: BRERuleCreate,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    new_rule = BRERule(
        field_name=rule.field_name,
        operator=rule.operator,
        value=rule.value,
        rejection_message=rule.rejection_message,
        is_active=rule.is_active
    )

    db.add(new_rule)
    db.commit()
    db.refresh(new_rule)

    return {
        "message": "BRE rule created successfully",
        "rule": new_rule
    }


@router.put("/bre-rules/{rule_id}")
def update_bre_rule(
    rule_id: int,
    rule_data: BRERuleUpdate,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    rule = (
        db.query(BRERule)
        .filter(BRERule.id == rule_id)
        .first()
    )

    if rule is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="BRE rule not found"
        )

    update_data = rule_data.model_dump(
        exclude_unset=True
    )

    for field, value in update_data.items():
        setattr(rule, field, value)

    db.commit()
    db.refresh(rule)

    return {
        "message": "BRE rule updated successfully",
        "rule": rule
    }


@router.delete("/bre-rules/{rule_id}")
def delete_bre_rule(
    rule_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    rule = (
        db.query(BRERule)
        .filter(BRERule.id == rule_id)
        .first()
    )

    if rule is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="BRE rule not found"
        )

    db.delete(rule)
    db.commit()

    return {
        "message": "BRE rule deleted successfully"
    }


@router.get("/dashboard")
def get_dashboard(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    total_leads = db.query(Lead).count()

    eligible_leads = (
        db.query(Lead)
        .filter(Lead.bre_status == "Eligible")
        .count()
    )

    rejected_leads = (
        db.query(Lead)
        .filter(Lead.bre_status == "Not Eligible")
        .count()
    )

    average_credit_score = (
        db.query(func.avg(Lead.credit_score))
        .filter(Lead.credit_score.isnot(None))
        .scalar()
    )

    recent_leads = (
        db.query(Lead)
        .order_by(Lead.created_at.desc())
        .limit(5)
        .all()
    )

    return {
        "total_leads": total_leads,
        "eligible_leads": eligible_leads,
        "rejected_leads": rejected_leads,
        "average_credit_score": (
            round(
                float(average_credit_score),
                2
            )
            if average_credit_score
            is not None
            else 0
        ),
        "recent_leads": recent_leads
    }