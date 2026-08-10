from datetime import date


class BREEngine:

    @staticmethod
    def calculate_age(
        date_of_birth: date
    ) -> int:
        today = date.today()

        age = (
            today.year
            - date_of_birth.year
        )

        if (
            today.month,
            today.day
        ) < (
            date_of_birth.month,
            date_of_birth.day
        ):
            age -= 1

        return age

    @staticmethod
    def compare(
        actual_value,
        operator,
        rule_value
    ) -> bool:

        if operator == ">=":
            return (
                actual_value >=
                rule_value
            )

        if operator == "<=":
            return (
                actual_value <=
                rule_value
            )

        if operator == ">":
            return (
                actual_value >
                rule_value
            )

        if operator == "<":
            return (
                actual_value <
                rule_value
            )

        if operator == "==":
            return (
                actual_value ==
                rule_value
            )

        raise ValueError(
            f"Unsupported operator: "
            f"{operator}"
        )

    @classmethod
    def evaluate(
        cls,
        lead,
        rules
    ):
        rejection_reasons = []

        age = cls.calculate_age(
            lead.date_of_birth
        )

        property_value = float(
            lead.property_value
        )

        if property_value <= 0:
            return (
                "Not Eligible",
                [
                    "Property value must "
                    "be greater than zero"
                ]
            )

        loan_to_property_ratio = (
            float(
                lead.loan_amount
            )
            / property_value
        ) * 100

        field_values = {
            "age":
                age,

            "monthly_income":
                float(
                    lead.monthly_income
                ),

            "credit_score":
                lead.credit_score,

            "loan_to_property_ratio":
                loan_to_property_ratio,
        }

        processed_rules = set()

        for rule in rules:

            rule_key = (
                rule.field_name,
                rule.operator,
                float(rule.value),
                rule.rejection_message,
            )

            if rule_key in processed_rules:
                continue

            processed_rules.add(
                rule_key
            )

            actual_value = (
                field_values.get(
                    rule.field_name
                )
            )

            if actual_value is None:
                continue

            passed = cls.compare(
                actual_value,
                rule.operator,
                float(rule.value)
            )

            if not passed:
                if (
                    rule.rejection_message
                    not in
                    rejection_reasons
                ):
                    rejection_reasons.append(
                        rule.rejection_message
                    )

        if rejection_reasons:
            return (
                "Not Eligible",
                rejection_reasons
            )

        return (
            "Eligible",
            []
        )   