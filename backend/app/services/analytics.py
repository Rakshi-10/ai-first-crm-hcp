from collections import Counter
from typing import Any

from app.db.models import Interaction


def build_summary(interactions: list[Interaction]) -> dict[str, Any]:
    sentiments = Counter(item.sentiment for item in interactions)
    products = Counter(item.product for item in interactions)
    latest_date = max((item.date for item in interactions), default=None)

    return {
        "total_meetings": len(interactions),
        "sentiments": dict(sentiments),
        "products": dict(products),
        "latest_interaction_date": latest_date,
    }

