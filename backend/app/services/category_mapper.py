"""
Canonical product-name -> Marketplace category mapping.

Fixes the "Paddy shows as Vegetables" bug by ensuring Paddy / Rice / Basmati
maps to "Cereal".
"""
from typing import Optional

ALLOWED_CATEGORIES = ["Cereal", "Vegetables", "Rice", "Cotton", "Fruits", "Seeds", "Pulses", "Cash Crop"]

# Keyword -> category. Longest keyword matches first.
_KEYWORD_CATEGORY = {
    # Cereal (Paddy / Rice)
    "paddy": "Cereal", "rice": "Cereal", "basmati": "Cereal", "wheat": "Cereal", "maize": "Cereal",
    # Cotton
    "cotton": "Cotton",
    # Fruits
    "mango": "Fruits", "banana": "Fruits", "grape": "Fruits", "papaya": "Fruits",
    "guava": "Fruits", "orange": "Fruits", "pomegranate": "Fruits", "apple": "Fruits",
    "watermelon": "Fruits", "melon": "Fruits", "fruit": "Fruits",
    # Seeds / Pulses
    "groundnut": "Seeds", "peanut": "Seeds", "soybean": "Seeds", "soya": "Seeds",
    "sunflower seed": "Seeds", "seed": "Seeds", "pulse": "Pulses", "chickpea": "Pulses",
    # Vegetables
    "tomato": "Vegetables", "onion": "Vegetables", "potato": "Vegetables",
    "brinjal": "Vegetables", "eggplant": "Vegetables", "cabbage": "Vegetables",
    "cauliflower": "Vegetables", "carrot": "Vegetables", "chilli": "Vegetables",
    "chili": "Vegetables", "okra": "Vegetables", "spinach": "Vegetables",
    "vegetable": "Vegetables",
}

_SORTED_KEYWORDS = sorted(_KEYWORD_CATEGORY.keys(), key=len, reverse=True)


def infer_category(title: str) -> Optional[str]:
    if not title:
        return None
    lowered = title.lower()
    for keyword in _SORTED_KEYWORDS:
        if keyword in lowered:
            return _KEYWORD_CATEGORY[keyword]
    return None


def resolve_category(title: str, provided_category: Optional[str]) -> str:
    inferred = infer_category(title)
    if inferred:
        return inferred
    if provided_category in ALLOWED_CATEGORIES:
        return provided_category
    return "Cereal"
