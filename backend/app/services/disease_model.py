"""
Crop disease prediction engine.

Design goal: swapping the mock for a real trained model later should mean
changing ONLY this file. Everything else (the API route, DB schema,
frontend) talks to `predict_disease(image_bytes) -> DiseasePredictionResult`
and doesn't know or care whether that's a hash-based mock or a real
TensorFlow/PyTorch model.

--- How to plug in a real model later ---
1. Train/export a classifier that maps an image to one of the DISEASE_CLASSES
   keys below (or extend the list).
2. Implement a class with the same shape as MockDiseaseModel — a
   `predict(image_bytes) -> tuple[str, float]` method returning
   (disease_key, confidence_0_to_100).
3. In `get_active_model()`, return your real model instead of
   MockDiseaseModel() (e.g. gated behind an env var like
   DISEASE_MODEL_PATH so it's opt-in and falls back to the mock if the
   model file/dependency isn't available — see the try/except pattern
   already stubbed below).
"""
import hashlib
import os
from dataclasses import dataclass
from typing import Optional

DISEASE_CLASSES = {
    "rice_blast": dict(
        disease_name="Rice Blast", severity="High",
        cause="Fungal infection by Magnaporthe oryzae, favored by high humidity and dense planting.",
        symptoms="Diamond-shaped lesions with gray centers and brown borders on leaves; lodging in severe cases.",
        organic_treatment="Apply neem oil spray weekly; remove and destroy infected plant debris.",
        chemical_treatment="Apply tricyclazole or isoprothiolane fungicide as per label dosage.",
        fertilizer_recommendation="Avoid excess nitrogen; split nitrogen doses across growth stages.",
        preventive_measures="Use resistant varieties, avoid dense planting, ensure proper field drainage.",
    ),
    "bacterial_leaf_blight": dict(
        disease_name="Bacterial Leaf Blight", severity="Moderate",
        cause="Bacterium Xanthomonas oryzae, spread through irrigation water and wind-driven rain.",
        symptoms="Water-soaked stripes on leaf margins turning yellow-white, wilting of seedlings.",
        organic_treatment="Apply Pseudomonas fluorescens-based bio-fungicide; avoid overhead irrigation.",
        chemical_treatment="Copper oxychloride spray at early symptom onset.",
        fertilizer_recommendation="Reduce nitrogen application; ensure balanced potassium levels.",
        preventive_measures="Use certified disease-free seed, avoid field flooding, practice crop rotation.",
    ),
    "tomato_late_blight": dict(
        disease_name="Tomato Late Blight", severity="Critical",
        cause="Oomycete pathogen Phytophthora infestans, thrives in cool, wet conditions.",
        symptoms="Dark, water-soaked lesions on leaves and stems; white mold on leaf undersides.",
        organic_treatment="Apply copper-based organic fungicide; improve airflow between plants.",
        chemical_treatment="Apply chlorothalonil or mancozeb fungicide at first sign of infection.",
        fertilizer_recommendation="Ensure adequate potassium to strengthen plant cell walls.",
        preventive_measures="Avoid overhead watering, stake plants for airflow, remove infected foliage immediately.",
    ),
    "tomato_early_blight": dict(
        disease_name="Tomato Early Blight", severity="Moderate",
        cause="Fungal pathogen Alternaria solani, common in warm humid climates.",
        symptoms="Concentric ring lesions on older leaves, yellowing around spots.",
        organic_treatment="Apply neem oil or baking soda spray; mulch to prevent soil splash.",
        chemical_treatment="Apply mancozeb or chlorothalonil-based fungicide.",
        fertilizer_recommendation="Maintain balanced NPK; avoid nitrogen excess which increases susceptibility.",
        preventive_measures="Rotate crops, remove lower infected leaves, avoid overhead irrigation.",
    ),
    "cotton_leaf_curl_virus": dict(
        disease_name="Cotton Leaf Curl Virus", severity="High",
        cause="Begomovirus transmitted by whitefly (Bemisia tabaci).",
        symptoms="Upward curling of leaves, thickened veins, stunted plant growth.",
        organic_treatment="Use yellow sticky traps and neem-based whitefly repellents.",
        chemical_treatment="Apply imidacloprid or thiamethoxam to control whitefly vectors.",
        fertilizer_recommendation="Apply balanced fertilization; avoid excess nitrogen which attracts whiteflies.",
        preventive_measures="Plant resistant varieties, remove volunteer host plants, monitor whitefly populations.",
    ),
    "wheat_leaf_rust": dict(
        disease_name="Wheat Leaf Rust", severity="Moderate",
        cause="Fungal pathogen Puccinia triticina, spreads via windborne spores.",
        symptoms="Orange-brown pustules scattered on leaf surfaces.",
        organic_treatment="Remove volunteer wheat plants; encourage natural predators of vectors.",
        chemical_treatment="Apply propiconazole or tebuconazole fungicide.",
        fertilizer_recommendation="Avoid late-season excess nitrogen application.",
        preventive_measures="Use resistant wheat varieties, timely sowing to avoid peak spore periods.",
    ),
    "maize_leaf_blight": dict(
        disease_name="Maize Northern Leaf Blight", severity="Moderate",
        cause="Fungal pathogen Exserohilum turcicum, favored by moderate temperatures and high humidity.",
        symptoms="Long, cigar-shaped gray-green lesions on leaves.",
        organic_treatment="Apply compost tea foliar spray; remove crop debris post-harvest.",
        chemical_treatment="Apply azoxystrobin or propiconazole fungicide.",
        fertilizer_recommendation="Maintain adequate potassium to improve plant resilience.",
        preventive_measures="Rotate with non-host crops, use resistant hybrids, till crop residue.",
    ),
    "powdery_mildew": dict(
        disease_name="Powdery Mildew", severity="Low",
        cause="Various fungal species favored by dry conditions with high humidity at night.",
        symptoms="White powdery spots on leaves and stems, leaf curling and yellowing.",
        organic_treatment="Spray diluted milk solution or potassium bicarbonate weekly.",
        chemical_treatment="Apply sulfur-based or myclobutanil fungicide.",
        fertilizer_recommendation="Avoid excess nitrogen; ensure adequate but not excessive irrigation.",
        preventive_measures="Improve air circulation, avoid overcrowding plants, prune affected areas.",
    ),
    "citrus_canker": dict(
        disease_name="Citrus Canker", severity="High",
        cause="Bacterium Xanthomonas citri, spread by wind-driven rain and contaminated tools.",
        symptoms="Raised corky lesions with yellow halos on leaves, stems, and fruit.",
        organic_treatment="Apply copper-based organic bactericide; disinfect pruning tools.",
        chemical_treatment="Copper hydroxide spray at regular intervals during wet season.",
        fertilizer_recommendation="Maintain balanced fertilization to support tree vigor.",
        preventive_measures="Use windbreaks, avoid overhead irrigation, remove and destroy infected material.",
    ),
    "healthy": dict(
        disease_name="Healthy — No Disease Detected", severity="Low",
        cause="No pathogenic cause detected in the uploaded image.",
        symptoms="No visible lesions, discoloration, or growth abnormalities detected.",
        organic_treatment="No treatment needed. Continue regular organic maintenance practices.",
        chemical_treatment="No treatment needed.",
        fertilizer_recommendation="Maintain current fertilization schedule based on crop stage.",
        preventive_measures="Continue routine monitoring, proper irrigation, and field sanitation.",
    ),
}

_CLASS_KEYS = list(DISEASE_CLASSES.keys())


@dataclass
class DiseasePredictionResult:
    disease_name: str
    confidence: float
    severity: str
    cause: str
    symptoms: str
    organic_treatment: str
    chemical_treatment: str
    fertilizer_recommendation: str
    preventive_measures: str


class MockDiseaseModel:
    """
    Deterministic-but-realistic mock: the same image always yields the same
    prediction (hashed from image bytes), with a plausible confidence score,
    rather than pure random noise on every call. This is what runs when no
    real trained model is configured.
    """

    def predict(self, image_bytes: bytes) -> DiseasePredictionResult:
        digest = hashlib.md5(image_bytes).hexdigest()
        class_index = int(digest[:8], 16) % len(_CLASS_KEYS)
        confidence_seed = int(digest[8:12], 16) % 2000  # 0-1999
        confidence = round(75.0 + (confidence_seed / 2000) * 22.0, 1)  # 75.0 - 97.0

        key = _CLASS_KEYS[class_index]
        data = DISEASE_CLASSES[key]
        return DiseasePredictionResult(confidence=confidence, **data)


def get_active_model():
    """
    Returns the model instance to use for predictions. Real-model
    integration point: if DISEASE_MODEL_PATH is set and the ML dependency
    imports successfully, use it; otherwise fall back to the mock so the
    app always keeps working.
    """
    model_path = os.getenv("DISEASE_MODEL_PATH")
    if model_path:
        try:
            # Example real-model wiring (left commented — install
            # tensorflow/torch and implement a matching `.predict()` to
            # activate):
            #
            # from app.services.tf_disease_model import TFDiseaseModel
            # return TFDiseaseModel(model_path)
            pass
        except ImportError:
            pass
    return MockDiseaseModel()


def predict_disease(image_bytes: bytes) -> DiseasePredictionResult:
    model = get_active_model()
    return model.predict(image_bytes)
