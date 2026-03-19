def evaluate_decision_learning(decision):
    if not decision.predicted_outcome or not decision.outcome_rating:
        return None

    predicted_success = "growth" in decision.predicted_outcome.lower()

    actual_success = decision.outcome_rating >= 4

    accuracy = 1.0 if predicted_success == actual_success else 0.0

    feedback = {
        "predicted_success": predicted_success,
        "actual_success": actual_success,
        "accuracy": accuracy
    }

    return accuracy, feedback