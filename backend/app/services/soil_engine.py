"""
Soil health scoring engine.

Pure functions (no DB, no request objects) so the scoring logic can be
unit tested directly and reused anywhere (API route, background job,
notification trigger) without duplication.

Scale conventions used here (documented for whoever wires up real sensors
later): N/P/K are 0-100 relative index values (not raw kg/ha), pH is the
standard 0-14 scale, moisture is a 0-100 percentage.
"""
from dataclasses import dataclass, field
from typing import List

IDEAL_NPK = 60.0        # midpoint of the healthy range for N, P, K
IDEAL_PH_LOW, IDEAL_PH_HIGH = 6.0, 7.5
IDEAL_MOISTURE_LOW, IDEAL_MOISTURE_HIGH = 40.0, 60.0


@dataclass
class SoilAnalysis:
    health_score: float
    quality_label: str
    fertilizer_recommendations: List[str] = field(default_factory=list)
    improvement_suggestions: List[str] = field(default_factory=list)


def _npk_subscore(value: float) -> float:
    distance = abs(value - IDEAL_NPK)
    return max(0.0, 100.0 - distance * 1.8)


def _ph_subscore(ph: float) -> float:
    if IDEAL_PH_LOW <= ph <= IDEAL_PH_HIGH:
        return 100.0
    distance = IDEAL_PH_LOW - ph if ph < IDEAL_PH_LOW else ph - IDEAL_PH_HIGH
    return max(0.0, 100.0 - distance * 35)


def _moisture_subscore(moisture: float) -> float:
    if IDEAL_MOISTURE_LOW <= moisture <= IDEAL_MOISTURE_HIGH:
        return 100.0
    distance = IDEAL_MOISTURE_LOW - moisture if moisture < IDEAL_MOISTURE_LOW else moisture - IDEAL_MOISTURE_HIGH
    return max(0.0, 100.0 - distance * 2.5)


def _quality_label(score: float) -> str:
    if score >= 85:
        return "Excellent"
    if score >= 70:
        return "Good"
    if score >= 50:
        return "Fair"
    return "Poor"


def analyze_soil(nitrogen: float, phosphorus: float, potassium: float, ph: float, moisture: float) -> SoilAnalysis:
    n_score = _npk_subscore(nitrogen)
    p_score = _npk_subscore(phosphorus)
    k_score = _npk_subscore(potassium)
    ph_score = _ph_subscore(ph)
    moisture_score = _moisture_subscore(moisture)

    # Weighted blend: pH and moisture affect the whole crop's ability to
    # take up nutrients at all, so they're weighted heaviest.
    health_score = round(
        n_score * 0.15 + p_score * 0.15 + k_score * 0.15 + ph_score * 0.25 + moisture_score * 0.30,
        1,
    )

    fertilizer_recs: List[str] = []
    if nitrogen < IDEAL_NPK - 15:
        fertilizer_recs.append("Nitrogen is low — apply urea or a nitrogen-rich compost.")
    elif nitrogen > IDEAL_NPK + 15:
        fertilizer_recs.append("Nitrogen is high — hold off on nitrogen fertilizer this cycle.")

    if phosphorus < IDEAL_NPK - 15:
        fertilizer_recs.append("Phosphorus is low — apply DAP (di-ammonium phosphate) or bone meal.")
    elif phosphorus > IDEAL_NPK + 15:
        fertilizer_recs.append("Phosphorus is high — avoid phosphate fertilizers for now.")

    if potassium < IDEAL_NPK - 15:
        fertilizer_recs.append("Potassium is low — apply MOP (muriate of potash) or wood ash.")
    elif potassium > IDEAL_NPK + 15:
        fertilizer_recs.append("Potassium is high — reduce potash application.")

    improvement: List[str] = []
    if ph < IDEAL_PH_LOW:
        improvement.append(f"Soil is acidic (pH {ph}) — apply agricultural lime to raise pH toward {IDEAL_PH_LOW}-{IDEAL_PH_HIGH}.")
    elif ph > IDEAL_PH_HIGH:
        improvement.append(f"Soil is alkaline (pH {ph}) — apply gypsum or elemental sulfur to lower pH.")

    if moisture < IDEAL_MOISTURE_LOW:
        improvement.append(f"Moisture is low ({moisture}%) — increase irrigation frequency.")
    elif moisture > IDEAL_MOISTURE_HIGH:
        improvement.append(f"Moisture is high ({moisture}%) — improve drainage or reduce irrigation.")

    if not fertilizer_recs:
        fertilizer_recs.append("N-P-K levels are within a healthy range — maintain current fertilization.")
    if not improvement:
        improvement.append("pH and moisture are within healthy ranges — no immediate action needed.")

    return SoilAnalysis(
        health_score=max(0.0, min(100.0, health_score)),
        quality_label=_quality_label(health_score),
        fertilizer_recommendations=fertilizer_recs,
        improvement_suggestions=improvement,
    )
