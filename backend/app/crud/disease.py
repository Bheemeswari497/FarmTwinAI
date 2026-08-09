from sqlalchemy.orm import Session
from app.models.disease_prediction import DiseasePrediction


def create_prediction(db: Session, user_id: int, farm_id: int | None, image_path: str, result) -> DiseasePrediction:
    prediction = DiseasePrediction(
        user_id=user_id, farm_id=farm_id, image_path=image_path,
        disease_name=result.disease_name, confidence=result.confidence, severity=result.severity,
        cause=result.cause, symptoms=result.symptoms,
        organic_treatment=result.organic_treatment, chemical_treatment=result.chemical_treatment,
        fertilizer_recommendation=result.fertilizer_recommendation, preventive_measures=result.preventive_measures,
    )
    db.add(prediction)
    db.commit()
    db.refresh(prediction)
    return prediction


def list_predictions(db: Session, user_id: int):
    return db.query(DiseasePrediction).filter(DiseasePrediction.user_id == user_id).order_by(DiseasePrediction.created_at.desc()).all()


def get_prediction(db: Session, prediction_id: int, user_id: int):
    return db.query(DiseasePrediction).filter(DiseasePrediction.id == prediction_id, DiseasePrediction.user_id == user_id).first()


def delete_prediction(db: Session, prediction: DiseasePrediction):
    db.delete(prediction)
    db.commit()


def count_high_severity(db: Session, user_id: int) -> int:
    return db.query(DiseasePrediction).filter(
        DiseasePrediction.user_id == user_id,
        DiseasePrediction.severity.in_(["High", "Critical"]),
    ).count()
