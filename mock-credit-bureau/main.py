from fastapi import FastAPI, HTTPException
from pydantic import BaseModel


app = FastAPI(
    title="Mock Credit Bureau API"
)


class CreditScoreRequest(BaseModel):
    full_name: str
    mobile_number: str
    date_of_birth: str


def generate_score(mobile_number: str) -> int:
    digits = [int(char) for char in mobile_number if char.isdigit()]

    if not digits:
        return 700

    score_seed = sum(digits)

    return 650 + (score_seed % 151)


@app.post("/credit-score")
def get_credit_score(request: CreditScoreRequest):
    if request.mobile_number == "9999999999":
        raise HTTPException(
            status_code=503,
            detail="Credit bureau service temporarily unavailable"
        )

    if request.mobile_number == "0000000000":
        return {
            "status": "NO_HIT",
            "credit_score": None,
            "message": "No credit history found"
        }

    score = generate_score(
        request.mobile_number
    )

    return {
        "status": "SUCCESS",
        "credit_score": score,
        "message": "Credit score fetched successfully"
    }