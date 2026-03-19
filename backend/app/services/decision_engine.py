def calculate_weighted_scores(result, weights):
    scores = {}

    if result and "options_analysis" in result:
        for option in result["options_analysis"]:
            option_id = option["option_id"]

            growth = option.get("fit_score", 50)
            risk = option.get("risk_score", 50)
            cost = 50

            score = (
                growth * weights["growth"]
                + (100 - risk) * weights["risk"]
                + (100 - cost) * weights["cost"]
            )

            scores[option_id] = round(score, 2)

    return scores