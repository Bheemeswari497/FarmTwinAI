"""
Seeds the expanded crop catalog on startup if missing. Idempotent.
"""
from sqlalchemy.orm import Session
from app.models.crop import Crop

EXPANDED_CROPS = [
    # CEREALS
    dict(name="Rice", category="Cereal", growth_duration_days=120, ideal_soil_types="Clay,Loamy", ideal_temp_min_c=20, ideal_temp_max_c=35, water_requirement_mm=1200, description="Staple cereal grown in flooded or well-irrigated fields."),
    dict(name="Wheat", category="Cereal", growth_duration_days=140, ideal_soil_types="Loamy,Black soil", ideal_temp_min_c=10, ideal_temp_max_c=25, water_requirement_mm=450, description="Cool-season cereal, needs well-drained loamy soil."),
    dict(name="Maize", category="Cereal", growth_duration_days=100, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=18, ideal_temp_max_c=32, water_requirement_mm=600, description="Warm-season cereal with high yield potential."),
    dict(name="Barley", category="Cereal", growth_duration_days=90, ideal_soil_types="Loamy,Clay", ideal_temp_min_c=12, ideal_temp_max_c=25, water_requirement_mm=400, description="Hardy cereal crop used for grain and malting."),
    dict(name="Sorghum", category="Cereal", growth_duration_days=110, ideal_soil_types="Loamy,Sandy,Black soil", ideal_temp_min_c=20, ideal_temp_max_c=35, water_requirement_mm=450, description="Drought-tolerant millet cereal for arid regions."),
    dict(name="Pearl Millet", category="Cereal", growth_duration_days=85, ideal_soil_types="Sandy,Loamy", ideal_temp_min_c=22, ideal_temp_max_c=38, water_requirement_mm=350, description="Nutritious coarse grain resilient to drought."),
    dict(name="Finger Millet", category="Cereal", growth_duration_days=105, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=18, ideal_temp_max_c=30, water_requirement_mm=500, description="Calcium-rich millet crop suitable for drylands."),
    dict(name="Oats", category="Cereal", growth_duration_days=120, ideal_soil_types="Loamy,Clay", ideal_temp_min_c=10, ideal_temp_max_c=22, water_requirement_mm=500, description="Cool-climate nutrient-dense grain crop."),
    dict(name="Rye", category="Cereal", growth_duration_days=130, ideal_soil_types="Sandy,Loamy", ideal_temp_min_c=8, ideal_temp_max_c=20, water_requirement_mm=450, description="Hardy winter grain suited for poor soils."),

    # PULSES / LEGUMES
    dict(name="Chickpea", category="Pulse", growth_duration_days=100, ideal_soil_types="Loamy,Black soil", ideal_temp_min_c=15, ideal_temp_max_c=28, water_requirement_mm=350, description="Major pulse crop rich in protein."),
    dict(name="Pigeon Pea", category="Pulse", growth_duration_days=180, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=20, ideal_temp_max_c=35, water_requirement_mm=600, description="Deep-rooted pulse crop fixing soil nitrogen."),
    dict(name="Green Gram", category="Pulse", growth_duration_days=70, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=25, ideal_temp_max_c=35, water_requirement_mm=350, description="Short-duration pulse crop ideal for crop rotation."),
    dict(name="Black Gram", category="Pulse", growth_duration_days=75, ideal_soil_types="Loamy,Black soil", ideal_temp_min_c=25, ideal_temp_max_c=35, water_requirement_mm=400, description="Protein-rich pulse suitable for warm climates."),
    dict(name="Lentil", category="Pulse", growth_duration_days=110, ideal_soil_types="Loamy,Silty", ideal_temp_min_c=10, ideal_temp_max_c=24, water_requirement_mm=300, description="Cool-season leguminous pulse crop."),
    dict(name="Cowpea", category="Pulse", growth_duration_days=80, ideal_soil_types="Sandy,Loamy", ideal_temp_min_c=20, ideal_temp_max_c=35, water_requirement_mm=450, description="Heat-tolerant legume used for grain and fodder."),
    dict(name="Field Pea", category="Pulse", growth_duration_days=95, ideal_soil_types="Loamy,Clay", ideal_temp_min_c=10, ideal_temp_max_c=22, water_requirement_mm=400, description="Cool-season leguminous grain crop."),
    dict(name="Kidney Bean", category="Pulse", growth_duration_days=90, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=15, ideal_temp_max_c=27, water_requirement_mm=500, description="Popular pulse crop needing well-drained fertile soil."),
    dict(name="Soybean", category="Pulse", growth_duration_days=100, ideal_soil_types="Loamy,Black soil", ideal_temp_min_c=20, ideal_temp_max_c=30, water_requirement_mm=500, description="Nitrogen-fixing legume grown for oil and protein."),

    # VEGETABLES
    dict(name="Tomato", category="Vegetable", growth_duration_days=90, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=18, ideal_temp_max_c=29, water_requirement_mm=500, description="Popular vegetable crop sensitive to waterlogging."),
    dict(name="Onion", category="Vegetable", growth_duration_days=110, ideal_soil_types="Loamy,Silty", ideal_temp_min_c=13, ideal_temp_max_c=28, water_requirement_mm=400, description="Bulb vegetable needing well-drained fertile soil."),
    dict(name="Potato", category="Vegetable", growth_duration_days=100, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=15, ideal_temp_max_c=24, water_requirement_mm=500, description="Major tuber vegetable crop preferring cool weather."),
    dict(name="Brinjal", category="Vegetable", growth_duration_days=120, ideal_soil_types="Loamy,Silty", ideal_temp_min_c=20, ideal_temp_max_c=32, water_requirement_mm=600, description="Warm-season solanaceous vegetable crop."),
    dict(name="Cabbage", category="Vegetable", growth_duration_days=85, ideal_soil_types="Loamy,Clay", ideal_temp_min_c=12, ideal_temp_max_c=22, water_requirement_mm=450, description="Cool-season leafy head vegetable."),
    dict(name="Cauliflower", category="Vegetable", growth_duration_days=90, ideal_soil_types="Loamy,Silty", ideal_temp_min_c=15, ideal_temp_max_c=23, water_requirement_mm=450, description="Nutritious curd vegetable requiring moist soil."),
    dict(name="Carrot", category="Vegetable", growth_duration_days=75, ideal_soil_types="Sandy,Loamy", ideal_temp_min_c=15, ideal_temp_max_c=22, water_requirement_mm=350, description="Root vegetable needing deep loose soil."),
    dict(name="Okra", category="Vegetable", growth_duration_days=65, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=22, ideal_temp_max_c=35, water_requirement_mm=500, description="Warm-season pod vegetable crop."),
    dict(name="Chilli", category="Vegetable", growth_duration_days=130, ideal_soil_types="Loamy,Black soil", ideal_temp_min_c=20, ideal_temp_max_c=32, water_requirement_mm=600, description="Spicy spice and vegetable crop."),
    dict(name="Spinach", category="Vegetable", growth_duration_days=45, ideal_soil_types="Loamy,Silty", ideal_temp_min_c=10, ideal_temp_max_c=24, water_requirement_mm=300, description="Fast-growing leafy green vegetable."),
    dict(name="Radish", category="Vegetable", growth_duration_days=40, ideal_soil_types="Sandy,Loamy", ideal_temp_min_c=12, ideal_temp_max_c=25, water_requirement_mm=250, description="Quick-maturing root vegetable."),
    dict(name="Beetroot", category="Vegetable", growth_duration_days=70, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=14, ideal_temp_max_c=24, water_requirement_mm=350, description="Red root vegetable rich in antioxidants."),
    dict(name="Peas", category="Vegetable", growth_duration_days=75, ideal_soil_types="Loamy,Silty", ideal_temp_min_c=10, ideal_temp_max_c=22, water_requirement_mm=400, description="Cool-season green pod vegetable."),
    dict(name="Cucumber", category="Vegetable", growth_duration_days=60, ideal_soil_types="Sandy,Loamy", ideal_temp_min_c=20, ideal_temp_max_c=33, water_requirement_mm=450, description="Vining vegetable crop requiring warmth."),
    dict(name="Pumpkin", category="Vegetable", growth_duration_days=100, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=18, ideal_temp_max_c=30, water_requirement_mm=500, description="Large cucurbit vegetable crop."),
    dict(name="Bottle Gourd", category="Vegetable", growth_duration_days=70, ideal_soil_types="Sandy,Loamy", ideal_temp_min_c=22, ideal_temp_max_c=35, water_requirement_mm=450, description="Popular vining summer vegetable."),
    dict(name="Bitter Gourd", category="Vegetable", growth_duration_days=75, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=22, ideal_temp_max_c=35, water_requirement_mm=450, description="Medicinal cucurbit vegetable crop."),
    dict(name="Ridge Gourd", category="Vegetable", growth_duration_days=65, ideal_soil_types="Sandy,Loamy", ideal_temp_min_c=20, ideal_temp_max_c=32, water_requirement_mm=400, description="Nutritious green gourd vegetable."),
    dict(name="Capsicum", category="Vegetable", growth_duration_days=90, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=18, ideal_temp_max_c=28, water_requirement_mm=550, description="Sweet pepper vegetable needing moderate moisture."),
    dict(name="Beans", category="Vegetable", growth_duration_days=65, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=16, ideal_temp_max_c=28, water_requirement_mm=400, description="Green pod vegetable crop."),
    dict(name="Sweet Corn", category="Vegetable", growth_duration_days=85, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=18, ideal_temp_max_c=32, water_requirement_mm=500, description="Specialty corn grown for sweet kernels."),
    dict(name="Broccoli", category="Vegetable", growth_duration_days=80, ideal_soil_types="Loamy,Clay", ideal_temp_min_c=13, ideal_temp_max_c=22, water_requirement_mm=450, description="Cool-season florets vegetable."),
    dict(name="Garlic", category="Vegetable", growth_duration_days=140, ideal_soil_types="Loamy,Silty", ideal_temp_min_c=12, ideal_temp_max_c=24, water_requirement_mm=400, description="Pungent bulb crop used in culinary dishes."),
    dict(name="Ginger", category="Vegetable", growth_duration_days=240, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=20, ideal_temp_max_c=32, water_requirement_mm=1200, description="Rhizome crop requiring shade and organic soil."),
    dict(name="Turnip", category="Vegetable", growth_duration_days=55, ideal_soil_types="Sandy,Loamy", ideal_temp_min_c=10, ideal_temp_max_c=22, water_requirement_mm=300, description="Cool-weather root vegetable."),

    # FRUITS
    dict(name="Mango", category="Fruit", growth_duration_days=1460, ideal_soil_types="Loamy,Red soil", ideal_temp_min_c=24, ideal_temp_max_c=35, water_requirement_mm=900, description="Tropical fruit tree, drought-tolerant once established."),
    dict(name="Banana", category="Fruit", growth_duration_days=300, ideal_soil_types="Loamy,Silty", ideal_temp_min_c=20, ideal_temp_max_c=35, water_requirement_mm=1800, description="Fast-growing fruit crop requiring consistent moisture."),
    dict(name="Apple", category="Fruit", growth_duration_days=1800, ideal_soil_types="Loamy,Silty", ideal_temp_min_c=5, ideal_temp_max_c=24, water_requirement_mm=800, description="Temperate fruit tree requiring winter chilling."),
    dict(name="Orange", category="Fruit", growth_duration_days=1000, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=15, ideal_temp_max_c=35, water_requirement_mm=1000, description="Citrus fruit crop needing sunny climate."),
    dict(name="Papaya", category="Fruit", growth_duration_days=270, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=22, ideal_temp_max_c=38, water_requirement_mm=1200, description="Fast-fruiting tropical tree crop."),
    dict(name="Guava", category="Fruit", growth_duration_days=730, ideal_soil_types="Loamy,Sandy,Clay", ideal_temp_min_c=15, ideal_temp_max_c=35, water_requirement_mm=800, description="Hardy tropical fruit tree rich in Vitamin C."),
    dict(name="Pomegranate", category="Fruit", growth_duration_days=730, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=18, ideal_temp_max_c=38, water_requirement_mm=600, description="Drought-resistant fruit crop suited for dry regions."),
    dict(name="Grapes", category="Fruit", growth_duration_days=1000, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=15, ideal_temp_max_c=35, water_requirement_mm=700, description="Vine fruit crop requiring pruning and trellis support."),
    dict(name="Watermelon", category="Fruit", growth_duration_days=90, ideal_soil_types="Sandy,Loamy", ideal_temp_min_c=22, ideal_temp_max_c=35, water_requirement_mm=500, description="Refreshing summer vine fruit."),
    dict(name="Muskmelon", category="Fruit", growth_duration_days=85, ideal_soil_types="Sandy,Loamy", ideal_temp_min_c=22, ideal_temp_max_c=35, water_requirement_mm=450, description="Sweet melon crop preferring dry hot weather."),
    dict(name="Pineapple", category="Fruit", growth_duration_days=500, ideal_soil_types="Sandy,Loamy", ideal_temp_min_c=20, ideal_temp_max_c=32, water_requirement_mm=1100, description="Tropical bromeliad fruit crop."),
    dict(name="Coconut", category="Fruit", growth_duration_days=2190, ideal_soil_types="Sandy,Coastal", ideal_temp_min_c=22, ideal_temp_max_c=34, water_requirement_mm=1500, description="Perennial coastal palm tree fruit."),
    dict(name="Lemon", category="Fruit", growth_duration_days=730, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=15, ideal_temp_max_c=35, water_requirement_mm=900, description="Citrus fruit crop high in citric acid."),
    dict(name="Sweet Lime", category="Fruit", growth_duration_days=730, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=15, ideal_temp_max_c=35, water_requirement_mm=950, description="Sweet citrus fruit suited for warm climates."),
    dict(name="Jackfruit", category="Fruit", growth_duration_days=1825, ideal_soil_types="Loamy,Red soil", ideal_temp_min_c=20, ideal_temp_max_c=38, water_requirement_mm=1400, description="Large tropical tree bearing massive fruits."),
    dict(name="Custard Apple", category="Fruit", growth_duration_days=1095, ideal_soil_types="Sandy,Rocky", ideal_temp_min_c=18, ideal_temp_max_c=38, water_requirement_mm=500, description="Drought-tolerant tropical fruit tree."),
    dict(name="Sapota", category="Fruit", growth_duration_days=1460, ideal_soil_types="Loamy,Black soil", ideal_temp_min_c=15, ideal_temp_max_c=38, water_requirement_mm=1000, description="Sweet brown tropical fruit tree."),
    dict(name="Strawberry", category="Fruit", growth_duration_days=120, ideal_soil_types="Sandy,Loamy", ideal_temp_min_c=12, ideal_temp_max_c=25, water_requirement_mm=450, description="Small berry fruit crop preferring mild temperatures."),
    dict(name="Peach", category="Fruit", growth_duration_days=1095, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=10, ideal_temp_max_c=28, water_requirement_mm=750, description="Stone fruit tree requiring moderate winter chill."),
    dict(name="Pear", category="Fruit", growth_duration_days=1460, ideal_soil_types="Loamy,Silty", ideal_temp_min_c=8, ideal_temp_max_c=26, water_requirement_mm=800, description="Temperate pome fruit crop."),
    dict(name="Plum", category="Fruit", growth_duration_days=1095, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=10, ideal_temp_max_c=26, water_requirement_mm=700, description="Stone fruit tree bearing sweet purple/red fruits."),

    # COMMERCIAL / CASH CROPS
    dict(name="Sugarcane", category="Cash Crop", growth_duration_days=365, ideal_soil_types="Loamy,Clay", ideal_temp_min_c=20, ideal_temp_max_c=38, water_requirement_mm=1800, description="Long-duration crop needing abundant water and warm climate."),
    dict(name="Cotton", category="Cash Crop", growth_duration_days=180, ideal_soil_types="Black soil,Loamy", ideal_temp_min_c=21, ideal_temp_max_c=35, water_requirement_mm=700, description="Fiber crop, prefers black cotton soil and a long frost-free season."),
    dict(name="Groundnut", category="Cash Crop", growth_duration_days=115, ideal_soil_types="Sandy,Loamy", ideal_temp_min_c=22, ideal_temp_max_c=33, water_requirement_mm=500, description="Oilseed pulse crop thriving in loose sandy soils."),
    dict(name="Sunflower", category="Cash Crop", growth_duration_days=95, ideal_soil_types="Loamy,Black soil", ideal_temp_min_c=18, ideal_temp_max_c=32, water_requirement_mm=550, description="Oilseed crop resilient to varying climates."),
    dict(name="Sesame", category="Cash Crop", growth_duration_days=85, ideal_soil_types="Sandy,Loamy", ideal_temp_min_c=25, ideal_temp_max_c=38, water_requirement_mm=350, description="Ancient drought-resistant oilseed crop."),
    dict(name="Tea", category="Cash Crop", growth_duration_days=1825, ideal_soil_types="Loamy,Acidic", ideal_temp_min_c=15, ideal_temp_max_c=30, water_requirement_mm=1800, description="Perennial plantation crop preferring humid slopes."),
    dict(name="Coffee", category="Cash Crop", growth_duration_days=1825, ideal_soil_types="Loamy,Volcanic", ideal_temp_min_c=15, ideal_temp_max_c=28, water_requirement_mm=1600, description="Shade-loving plantation beverage crop."),
    dict(name="Tobacco", category="Cash Crop", growth_duration_days=120, ideal_soil_types="Sandy,Loamy", ideal_temp_min_c=20, ideal_temp_max_c=32, water_requirement_mm=500, description="Commercial leaf crop needing sunny weather."),
    dict(name="Jute", category="Cash Crop", growth_duration_days=130, ideal_soil_types="Alluvial,Loamy", ideal_temp_min_c=24, ideal_temp_max_c=38, water_requirement_mm=1500, description="Natural bast fiber crop grown in humid conditions."),
    dict(name="Mustard", category="Cash Crop", growth_duration_days=110, ideal_soil_types="Loamy,Sandy", ideal_temp_min_c=10, ideal_temp_max_c=25, water_requirement_mm=350, description="Cool-season oilseed crop with yellow flowers."),
    dict(name="Castor", category="Cash Crop", growth_duration_days=160, ideal_soil_types="Sandy,Loamy", ideal_temp_min_c=20, ideal_temp_max_c=35, water_requirement_mm=500, description="Industrial oilseed crop resistant to drought."),
]


def seed_crops_if_empty(db: Session) -> None:
    existing_crops = db.query(Crop).all()
    existing_names = {c.name.lower(): c for c in existing_crops}

    added = 0
    for entry in EXPANDED_CROPS:
        name_key = entry["name"].lower()
        if name_key not in existing_names:
            db.add(Crop(**entry))
            existing_names[name_key] = True
            added += 1
        else:
            # Update category for consistency if existing
            c = existing_names[name_key]
            if isinstance(c, Crop) and c.category != entry["category"]:
                c.category = entry["category"]
    db.commit()
