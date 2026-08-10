from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Integer,
    Numeric,
    String,
)
from sqlalchemy.sql import func

from app.database import Base


class BRERule(Base):
    __tablename__ = "bre_rules"

    id = Column(Integer, primary_key=True, index=True)

    field_name = Column(
        String(100),
        nullable=False
    )

    operator = Column(
        String(10),
        nullable=False
    )

    value = Column(
        Numeric(15, 2),
        nullable=False
    )

    rejection_message = Column(
        String(255),
        nullable=False
    )

    is_active = Column(
        Boolean,
        nullable=False,
        default=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )