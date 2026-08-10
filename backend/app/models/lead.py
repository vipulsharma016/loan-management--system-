from sqlalchemy import (
    Boolean,
    Column,
    Date,
    DateTime,
    Integer,
    Numeric,
    String,
    Text,
)
from sqlalchemy.sql import func

from app.database import Base


class Lead(Base):
    __tablename__ = "leads"

    id = Column(Integer, primary_key=True, index=True)

    # Customer details
    full_name = Column(String(150), nullable=False)

    mobile_number = Column(
        String(15),
        unique=True,
        nullable=False,
        index=True
    )

    email = Column(String(150), nullable=False)
    date_of_birth = Column(Date, nullable=False)
    city = Column(String(100), nullable=False)
    pincode = Column(String(10), nullable=False)

    # Loan details
    loan_type = Column(String(50), nullable=False)
    employment_type = Column(String(50), nullable=False)

    monthly_income = Column(
        Numeric(12, 2),
        nullable=False
    )

    loan_amount = Column(
        Numeric(15, 2),
        nullable=False
    )

    property_value = Column(
        Numeric(15, 2),
        nullable=False
    )

    # Customer consent
    consent = Column(Boolean, nullable=False)

    # Credit score result
    credit_score = Column(Integer, nullable=True)

    # BRE result
    bre_status = Column(String(30), nullable=True)
    rejection_reasons = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )