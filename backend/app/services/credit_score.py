import httpx


CREDIT_BUREAU_URL = "http://127.0.0.1:8001/credit-score"


class CreditScoreService:
    @staticmethod
    def get_credit_score(
        full_name: str,
        mobile_number: str,
        date_of_birth: str
    ) -> int:
        payload = {
            "full_name": full_name,
            "mobile_number": mobile_number,
            "date_of_birth": date_of_birth
        }

        try:
            response = httpx.post(
                CREDIT_BUREAU_URL,
                json=payload,
                timeout=5.0
            )

            response.raise_for_status()

        except httpx.HTTPError as exc:
            raise RuntimeError(
                "Credit bureau service unavailable"
            ) from exc

        data = response.json()

        if data.get("status") == "NO_HIT":
            raise RuntimeError(
                "No credit history found"
            )

        credit_score = data.get(
            "credit_score"
        )

        if credit_score is None:
            raise RuntimeError(
                "Credit score not returned"
            )

        return int(credit_score)