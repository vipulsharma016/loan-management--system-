from datetime import date
from typing import Literal

from pydantic import BaseModel, EmailStr, Field, field_validator


class LeadCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)

    mobile_number: str = Field(
        min_length=10,
        max_length=15
    )

    email: EmailStr

    date_of_birth: date

    city: str = Field(min_length=2, max_length=100)

    pincode: str = Field(
        min_length=6,
        max_length=6
    )

    loan_type: Literal[
        "Home Loan",
        "Loan Against Property"
    ]

    employment_type: Literal[
        "Salaried",
        "Self Employed"
    ]

    monthly_income: float = Field(gt=0)

    loan_amount: float = Field(gt=0)

    property_value: float = Field(gt=0)

    consent: bool

    @field_validator("mobile_number")
    @classmethod
    def validate_mobile_number(cls, value: str):
        if not value.isdigit():
            raise ValueError("Mobile number must contain only digits")

        if len(value) != 10:
            raise ValueError("Mobile number must be exactly 10 digits")

        return value

    @field_validator("pincode")
    @classmethod
    def validate_pincode(cls, value: str):
        if not value.isdigit():
            raise ValueError("Pincode must contain only digits")

        return value

    @field_validator("consent")
    @classmethod
    def validate_consent(cls, value: bool):
        if value is not True:
            raise ValueError("Consent is mandatory")

        return value    