import os
import django

# Set up Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mufi_backend.settings')
django.setup()

from api.models import FoodItem

# Food Data
foods = [
    # Fruits
    {"name": "Banana", "qty": "1 Medium", "unit": "Number", "serving": 1.0, "cal": 105, "prot": 1.3, "carbs": 27.0, "fat": 0.3, "class": "Veg"},
    {"name": "Apple", "qty": "1 Medium", "unit": "Number", "serving": 1.0, "cal": 95, "prot": 0.5, "carbs": 25.0, "fat": 0.3, "class": "Veg"},
    {"name": "Orange", "qty": "1 Medium", "unit": "Number", "serving": 1.0, "cal": 62, "prot": 1.2, "carbs": 15.0, "fat": 0.2, "class": "Veg"},
    {"name": "Papaya", "qty": "100g", "unit": "Gram", "serving": 100.0, "cal": 43, "prot": 0.5, "carbs": 11.0, "fat": 0.2, "class": "Veg"},
    {"name": "Watermelon", "qty": "100g", "unit": "Gram", "serving": 100.0, "cal": 30, "prot": 0.6, "carbs": 8.0, "fat": 0.2, "class": "Veg"},
    {"name": "Guava", "qty": "100g", "unit": "Gram", "serving": 100.0, "cal": 68, "prot": 2.6, "carbs": 14.0, "fat": 1.0, "class": "Veg"},
    {"name": "Mango", "qty": "100g", "unit": "Gram", "serving": 100.0, "cal": 60, "prot": 0.8, "carbs": 15.0, "fat": 0.4, "class": "Veg"},

    # Sides & South Indian
    {"name": "Sambar", "qty": "1 Cup", "unit": "Number", "serving": 1.0, "cal": 120, "prot": 5.0, "carbs": 18.0, "fat": 3.0, "class": "Veg"},
    {"name": "Rasam", "qty": "1 Cup", "unit": "Number", "serving": 1.0, "cal": 40, "prot": 1.0, "carbs": 8.0, "fat": 0.5, "class": "Veg"},
    {"name": "Coconut Chutney", "qty": "2 Tbsp", "unit": "Number", "serving": 2.0, "cal": 90, "prot": 1.0, "carbs": 3.0, "fat": 8.0, "class": "Veg"},
    {"name": "Tomato Chutney", "qty": "2 Tbsp", "unit": "Number", "serving": 2.0, "cal": 35, "prot": 1.0, "carbs": 6.0, "fat": 1.0, "class": "Veg"},
    {"name": "Mint Chutney", "qty": "2 Tbsp", "unit": "Number", "serving": 2.0, "cal": 25, "prot": 1.0, "carbs": 4.0, "fat": 0.5, "class": "Veg"},
    {"name": "Peanut Chutney", "qty": "2 Tbsp", "unit": "Number", "serving": 2.0, "cal": 100, "prot": 4.0, "carbs": 4.0, "fat": 8.0, "class": "Veg"},
    {"name": "Curd", "qty": "100g", "unit": "Gram", "serving": 100.0, "cal": 98, "prot": 4.0, "carbs": 4.0, "fat": 6.0, "class": "Veg"},

    # Proteins & Meats
    {"name": "Boiled Egg", "qty": "1 Egg", "unit": "Number", "serving": 1.0, "cal": 78, "prot": 6.3, "carbs": 0.6, "fat": 5.3, "class": "Non-Veg"},
    {"name": "Egg White", "qty": "1 Egg White", "unit": "Number", "serving": 1.0, "cal": 17, "prot": 3.6, "carbs": 0.2, "fat": 0.0, "class": "Non-Veg"},
    {"name": "Omelette", "qty": "2 Eggs", "unit": "Number", "serving": 2.0, "cal": 154, "prot": 12.0, "carbs": 1.0, "fat": 11.0, "class": "Non-Veg"},
    {"name": "Paneer", "qty": "100g", "unit": "Gram", "serving": 100.0, "cal": 265, "prot": 18.0, "carbs": 2.0, "fat": 20.0, "class": "Veg"},
    {"name": "Tofu", "qty": "100g", "unit": "Gram", "serving": 100.0, "cal": 144, "prot": 15.0, "carbs": 3.0, "fat": 8.0, "class": "Veg"},
    {"name": "Grilled Chicken", "qty": "100g", "unit": "Gram", "serving": 100.0, "cal": 165, "prot": 31.0, "carbs": 0.0, "fat": 3.6, "class": "Non-Veg"},
    {"name": "Chicken Curry", "qty": "100g", "unit": "Gram", "serving": 100.0, "cal": 220, "prot": 24.0, "carbs": 5.0, "fat": 10.0, "class": "Non-Veg"},
    {"name": "Fish Curry", "qty": "100g", "unit": "Gram", "serving": 100.0, "cal": 180, "prot": 22.0, "carbs": 4.0, "fat": 8.0, "class": "Non-Veg"},
    {"name": "Boiled Fish", "qty": "100g", "unit": "Gram", "serving": 100.0, "cal": 150, "prot": 28.0, "carbs": 0.0, "fat": 4.0, "class": "Non-Veg"},
    {"name": "Sprouts", "qty": "100g", "unit": "Gram", "serving": 100.0, "cal": 105, "prot": 8.0, "carbs": 19.0, "fat": 1.0, "class": "Veg"},
    {"name": "Green Gram Sundal", "qty": "100g", "unit": "Gram", "serving": 100.0, "cal": 130, "prot": 8.0, "carbs": 20.0, "fat": 2.0, "class": "Veg"},
    {"name": "Chickpea Sundal", "qty": "100g", "unit": "Gram", "serving": 100.0, "cal": 164, "prot": 9.0, "carbs": 27.0, "fat": 2.5, "class": "Veg"},
]

def seed_foods():
    created_count = 0
    updated_count = 0
    for food_data in foods:
        obj, created = FoodItem.objects.update_or_create(
            name=food_data['name'],
            defaults={
                'classification': food_data['class'],
                'unit_type': food_data['unit'],
                'serving_quantity': food_data['serving'],
                'calories': food_data['cal'],
                'carbs': food_data['carbs'],
                'protein': food_data['prot'],
                'fat': food_data['fat'],
                'status': 'Active'
            }
        )
        if created:
            created_count += 1
        else:
            updated_count += 1
            
    print(f"Successfully processed {len(foods)} food items!")
    print(f"Created: {created_count}")
    print(f"Updated: {updated_count}")

if __name__ == "__main__":
    seed_foods()
