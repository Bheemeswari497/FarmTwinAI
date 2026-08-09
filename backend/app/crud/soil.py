from sqlalchemy.orm import Session
from app.models.soil_reading import SoilReading


def create_soil_reading(db: Session, farm_id: int, nitrogen: float, phosphorus: float, potassium: float,
                         ph: float, moisture: float, health_score: float, quality_label: str) -> SoilReading:
    reading = SoilReading(
        farm_id=farm_id, nitrogen=nitrogen, phosphorus=phosphorus, potassium=potassium,
        ph=ph, moisture=moisture, health_score=health_score, quality_label=quality_label,
    )
    db.add(reading)
    db.commit()
    db.refresh(reading)
    return reading


def list_soil_readings(db: Session, farm_id: int):
    return db.query(SoilReading).filter(SoilReading.farm_id == farm_id).order_by(SoilReading.recorded_at.desc()).all()


def latest_soil_reading(db: Session, farm_id: int) -> SoilReading | None:
    return db.query(SoilReading).filter(SoilReading.farm_id == farm_id).order_by(SoilReading.recorded_at.desc()).first()
