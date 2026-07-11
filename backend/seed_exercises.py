import os
import django

# Set up Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mufi_backend.settings')
django.setup()

from api.models import WorkoutCategory, ExerciseLibrary, WorkoutPlan, WorkoutSchedule, WorkoutScheduleExercise

# Workout Categories Data
categories = [
    {"name": "Chest", "description": "Exercises targeting the pectoral muscle groups, including upper, lower, and flat ranges."},
    {"name": "Back", "description": "Exercises targeting the lats, traps, rhomboids, and lower back muscles."},
    {"name": "Shoulders", "description": "Exercises targeting the anterior, lateral, and posterior deltoids."},
    {"name": "Biceps", "description": "Exercises targeting the biceps brachii and brachialis."},
    {"name": "Triceps", "description": "Exercises targeting the triceps brachii medial, lateral, and long heads."},
    {"name": "Legs", "description": "Exercises targeting the quadriceps, hamstrings, glutes, and calves."},
    {"name": "Core/Abs", "description": "Exercises targeting the rectus abdominis, obliques, and transverse abdominis."},
    {"name": "Cardio", "description": "Stamina and cardiovascular endurance exercises."},
    {"name": "HIIT", "description": "High-intensity interval training movements."},
    {"name": "Functional Training", "description": "Multi-joint compound movements mimicking daily utility tasks."},
    {"name": "Yoga", "description": "Yoga poses, flexibilities, and holds."},
    {"name": "Stretching", "description": "General flexibilities, warm-up, and cool-down routines."},
    {"name": "Mobility", "description": "Joint mobility, range of motion, and injury prevention exercises."},
    {"name": "Full Body", "description": "Multi-joint compound movements matching total body workouts."},
]

# Exercises Data
exercises = [
    # Chest
    {"name": "Bench Press", "category": "Chest", "target": "Chest", "equip": "Barbell", "diff": "Beginner", "sets": 4, "reps": "8-12", "rest": "90s"},
    {"name": "Incline Bench Press", "category": "Chest", "target": "Upper Chest", "equip": "Barbell", "diff": "Intermediate", "sets": 4, "reps": "8-12", "rest": "90s"},
    {"name": "Decline Bench Press", "category": "Chest", "target": "Lower Chest", "equip": "Barbell", "diff": "Intermediate", "sets": 4, "reps": "8-12", "rest": "90s"},
    {"name": "Dumbbell Bench Press", "category": "Chest", "target": "Chest", "equip": "Dumbbell", "diff": "Beginner", "sets": 4, "reps": "10-12", "rest": "60s"},
    {"name": "Incline Dumbbell Press", "category": "Chest", "target": "Upper Chest", "equip": "Dumbbell", "diff": "Intermediate", "sets": 4, "reps": "10-12", "rest": "60s"},
    {"name": "Dumbbell Fly", "category": "Chest", "target": "Chest", "equip": "Dumbbell", "diff": "Beginner", "sets": 3, "reps": "12-15", "rest": "60s"},
    {"name": "Cable Fly", "category": "Chest", "target": "Chest", "equip": "Cable", "diff": "Intermediate", "sets": 3, "reps": "12-15", "rest": "60s"},
    {"name": "Pec Deck Fly", "category": "Chest", "target": "Chest", "equip": "Machine", "diff": "Beginner", "sets": 3, "reps": "12-15", "rest": "60s"},
    {"name": "Push Up", "category": "Chest", "target": "Chest", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "15-20", "rest": "45s"},
    {"name": "Wide Push Up", "category": "Chest", "target": "Chest", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "15", "rest": "45s"},
    {"name": "Diamond Push Up", "category": "Chest", "target": "Chest", "equip": "Bodyweight", "diff": "Intermediate", "sets": 3, "reps": "12", "rest": "45s"},

    # Back
    {"name": "Deadlift", "category": "Back", "target": "Back", "equip": "Barbell", "diff": "Advanced", "sets": 4, "reps": "5", "rest": "120s"},
    {"name": "Bent Over Row", "category": "Back", "target": "Back", "equip": "Barbell", "diff": "Intermediate", "sets": 4, "reps": "8-12", "rest": "90s"},
    {"name": "T-Bar Row", "category": "Back", "target": "Back", "equip": "Machine", "diff": "Intermediate", "sets": 3, "reps": "10-12", "rest": "90s"},
    {"name": "Seated Cable Row", "category": "Back", "target": "Back", "equip": "Cable", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Lat Pulldown", "category": "Back", "target": "Lats", "equip": "Machine", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Pull Up", "category": "Back", "target": "Lats", "equip": "Bodyweight", "diff": "Intermediate", "sets": 3, "reps": "8-10", "rest": "90s"},
    {"name": "Chin Up", "category": "Back", "target": "Lats", "equip": "Bodyweight", "diff": "Intermediate", "sets": 3, "reps": "8-10", "rest": "90s"},
    {"name": "One Arm Dumbbell Row", "category": "Back", "target": "Back", "equip": "Dumbbell", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Machine Row", "category": "Back", "target": "Back", "equip": "Machine", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Straight Arm Pulldown", "category": "Back", "target": "Lats", "equip": "Cable", "diff": "Intermediate", "sets": 3, "reps": "12-15", "rest": "60s"},

    # Shoulders
    {"name": "Military Press", "category": "Shoulders", "target": "Shoulders", "equip": "Barbell", "diff": "Intermediate", "sets": 4, "reps": "8-12", "rest": "90s"},
    {"name": "Dumbbell Shoulder Press", "category": "Shoulders", "target": "Shoulders", "equip": "Dumbbell", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Arnold Press", "category": "Shoulders", "target": "Shoulders", "equip": "Dumbbell", "diff": "Intermediate", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Lateral Raise", "category": "Shoulders", "target": "Shoulders", "equip": "Dumbbell", "diff": "Beginner", "sets": 3, "reps": "12-15", "rest": "45s"},
    {"name": "Front Raise", "category": "Shoulders", "target": "Shoulders", "equip": "Dumbbell", "diff": "Beginner", "sets": 3, "reps": "12-15", "rest": "45s"},
    {"name": "Bent Over Reverse Fly", "category": "Shoulders", "target": "Shoulders", "equip": "Dumbbell", "diff": "Beginner", "sets": 3, "reps": "12-15", "rest": "45s"},
    {"name": "Upright Row", "category": "Shoulders", "target": "Shoulders", "equip": "Barbell", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Face Pull", "category": "Shoulders", "target": "Shoulders", "equip": "Cable", "diff": "Beginner", "sets": 3, "reps": "12-15", "rest": "45s"},
    {"name": "Machine Shoulder Press", "category": "Shoulders", "target": "Shoulders", "equip": "Machine", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Cable Lateral Raise", "category": "Shoulders", "target": "Shoulders", "equip": "Cable", "diff": "Intermediate", "sets": 3, "reps": "12-15", "rest": "45s"},

    # Biceps
    {"name": "Barbell Curl", "category": "Biceps", "target": "Biceps", "equip": "Barbell", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "45s"},
    {"name": "EZ Bar Curl", "category": "Biceps", "target": "Biceps", "equip": "EZ Bar", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "45s"},
    {"name": "Dumbbell Curl", "category": "Biceps", "target": "Biceps", "equip": "Dumbbell", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "45s"},
    {"name": "Hammer Curl", "category": "Biceps", "target": "Biceps", "equip": "Dumbbell", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "45s"},
    {"name": "Concentration Curl", "category": "Biceps", "target": "Biceps", "equip": "Dumbbell", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "45s"},
    {"name": "Preacher Curl", "category": "Biceps", "target": "Biceps", "equip": "EZ Bar", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "45s"},
    {"name": "Cable Curl", "category": "Biceps", "target": "Biceps", "equip": "Cable", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "45s"},
    {"name": "Spider Curl", "category": "Biceps", "target": "Biceps", "equip": "Barbell", "diff": "Intermediate", "sets": 3, "reps": "10-12", "rest": "45s"},
    {"name": "Incline Dumbbell Curl", "category": "Biceps", "target": "Biceps", "equip": "Dumbbell", "diff": "Intermediate", "sets": 3, "reps": "10-12", "rest": "45s"},
    {"name": "Reverse Curl", "category": "Biceps", "target": "Biceps", "equip": "Barbell", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "45s"},

    # Triceps
    {"name": "Tricep Pushdown", "category": "Triceps", "target": "Triceps", "equip": "Cable", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "45s"},
    {"name": "Rope Pushdown", "category": "Triceps", "target": "Triceps", "equip": "Cable", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "45s"},
    {"name": "Skull Crusher", "category": "Triceps", "target": "Triceps", "equip": "EZ Bar", "diff": "Intermediate", "sets": 3, "reps": "10-12", "rest": "45s"},
    {"name": "Close Grip Bench Press", "category": "Triceps", "target": "Triceps", "equip": "Barbell", "diff": "Intermediate", "sets": 3, "reps": "10-12", "rest": "45s"},
    {"name": "Overhead Tricep Extension", "category": "Triceps", "target": "Triceps", "equip": "Dumbbell", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "45s"},
    {"name": "Bench Dips", "category": "Triceps", "target": "Triceps", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "45s"},
    {"name": "Cable Kickback", "category": "Triceps", "target": "Triceps", "equip": "Cable", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "45s"},
    {"name": "Dumbbell Kickback", "category": "Triceps", "target": "Triceps", "equip": "Dumbbell", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "45s"},
    {"name": "Tricep Machine Dip", "category": "Triceps", "target": "Triceps", "equip": "Machine", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "45s"},

    # Legs
    {"name": "Squat", "category": "Legs", "target": "Quads", "equip": "Barbell", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Front Squat", "category": "Legs", "target": "Quads", "equip": "Barbell", "diff": "Intermediate", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Hack Squat", "category": "Legs", "target": "Quads", "equip": "Machine", "diff": "Intermediate", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Leg Press", "category": "Legs", "target": "Quads", "equip": "Machine", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Walking Lunges", "category": "Legs", "target": "Legs", "equip": "Dumbbell", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Bulgarian Split Squat", "category": "Legs", "target": "Legs", "equip": "Dumbbell", "diff": "Intermediate", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Leg Extension", "category": "Legs", "target": "Quads", "equip": "Machine", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Leg Curl", "category": "Legs", "target": "Hamstrings", "equip": "Machine", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Romanian Deadlift", "category": "Legs", "target": "Hamstrings", "equip": "Barbell", "diff": "Intermediate", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Stiff Leg Deadlift", "category": "Legs", "target": "Hamstrings", "equip": "Barbell", "diff": "Intermediate", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Standing Calf Raise", "category": "Legs", "target": "Calves", "equip": "Machine", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Seated Calf Raise", "category": "Legs", "target": "Calves", "equip": "Machine", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Goblet Squat", "category": "Legs", "target": "Quads", "equip": "Kettlebell", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Step Up", "category": "Legs", "target": "Legs", "equip": "Dumbbell", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "60s"},
    {"name": "Sumo Squat", "category": "Legs", "target": "Glutes", "equip": "Dumbbell", "diff": "Beginner", "sets": 3, "reps": "10-12", "rest": "60s"},

    # Core/Abs
    {"name": "Crunches", "category": "Core/Abs", "target": "Abs", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "15-20", "rest": "45s"},
    {"name": "Bicycle Crunch", "category": "Core/Abs", "target": "Abs", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "15-20", "rest": "45s"},
    {"name": "Russian Twist", "category": "Core/Abs", "target": "Abs", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "15-20", "rest": "45s"},
    {"name": "Leg Raise", "category": "Core/Abs", "target": "Abs", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "15-20", "rest": "45s"},
    {"name": "Hanging Leg Raise", "category": "Core/Abs", "target": "Abs", "equip": "Bodyweight", "diff": "Intermediate", "sets": 3, "reps": "15-20", "rest": "45s"},
    {"name": "Mountain Climbers", "category": "Core/Abs", "target": "Abs", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "15-20", "rest": "45s"},
    {"name": "Plank", "category": "Core/Abs", "target": "Abs", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "60s", "rest": "60s"},
    {"name": "Side Plank", "category": "Core/Abs", "target": "Abs", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "30s", "rest": "45s"},
    {"name": "Flutter Kicks", "category": "Core/Abs", "target": "Abs", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "15-20", "rest": "45s"},
    {"name": "V-Ups", "category": "Core/Abs", "target": "Abs", "equip": "Bodyweight", "diff": "Intermediate", "sets": 3, "reps": "15-20", "rest": "45s"},
    {"name": "Toe Touch", "category": "Core/Abs", "target": "Abs", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "15-20", "rest": "45s"},
    {"name": "Dead Bug", "category": "Core/Abs", "target": "Abs", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "15-20", "rest": "45s"},
    {"name": "Reverse Crunch", "category": "Core/Abs", "target": "Abs", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "15-20", "rest": "45s"},

    # Cardio
    {"name": "Treadmill Walk", "category": "Cardio", "target": "Cardio", "equip": "Treadmill", "diff": "Beginner", "sets": 1, "reps": "20 min", "rest": "0s"},
    {"name": "Treadmill Run", "category": "Cardio", "target": "Cardio", "equip": "Treadmill", "diff": "Intermediate", "sets": 1, "reps": "20 min", "rest": "0s"},
    {"name": "Cycling", "category": "Cardio", "target": "Cardio", "equip": "Stationary Bike", "diff": "Beginner", "sets": 1, "reps": "30 min", "rest": "0s"},
    {"name": "Cross Trainer", "category": "Cardio", "target": "Cardio", "equip": "Machine", "diff": "Beginner", "sets": 1, "reps": "20 min", "rest": "0s"},
    {"name": "Rowing Machine", "category": "Cardio", "target": "Cardio", "equip": "Machine", "diff": "Intermediate", "sets": 1, "reps": "15 min", "rest": "0s"},
    {"name": "Jump Rope", "category": "Cardio", "target": "Cardio", "equip": "Rope", "diff": "Beginner", "sets": 1, "reps": "10 min", "rest": "0s"},
    {"name": "Stair Climber", "category": "Cardio", "target": "Cardio", "equip": "Machine", "diff": "Intermediate", "sets": 1, "reps": "15 min", "rest": "0s"},
    {"name": "Jogging", "category": "Cardio", "target": "Cardio", "equip": "Bodyweight", "diff": "Beginner", "sets": 1, "reps": "30 min", "rest": "0s"},
    {"name": "Brisk Walking", "category": "Cardio", "target": "Cardio", "equip": "Bodyweight", "diff": "Beginner", "sets": 1, "reps": "30 min", "rest": "0s"},
    {"name": "Swimming", "category": "Cardio", "target": "Cardio", "equip": "Pool", "diff": "Intermediate", "sets": 1, "reps": "30 min", "rest": "0s"},

    # HIIT
    {"name": "Burpees", "category": "HIIT", "target": "HIIT", "equip": "Bodyweight", "diff": "Advanced", "sets": 3, "reps": "45s active", "rest": "15s"},
    {"name": "Jump Squats", "category": "HIIT", "target": "HIIT", "equip": "Bodyweight", "diff": "Intermediate", "sets": 3, "reps": "45s active", "rest": "15s"},
    {"name": "High Knees", "category": "HIIT", "target": "HIIT", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "45s active", "rest": "15s"},
    {"name": "Jumping Jacks", "category": "HIIT", "target": "HIIT", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "45s active", "rest": "15s"},
    {"name": "Battle Rope HIIT", "category": "HIIT", "target": "HIIT", "equip": "Battle Rope", "diff": "Intermediate", "sets": 3, "reps": "45s active", "rest": "15s"},
    {"name": "Box Jumps", "category": "HIIT", "target": "HIIT", "equip": "Plyo Box", "diff": "Intermediate", "sets": 3, "reps": "45s active", "rest": "15s"},
    {"name": "Kettlebell Swing HIIT", "category": "HIIT", "target": "HIIT", "equip": "Kettlebell", "diff": "Intermediate", "sets": 3, "reps": "45s active", "rest": "15s"},
    {"name": "Sprint Intervals", "category": "HIIT", "target": "HIIT", "equip": "Bodyweight", "diff": "Advanced", "sets": 3, "reps": "45s active", "rest": "15s"},
    {"name": "Medicine Ball Slam", "category": "HIIT", "target": "HIIT", "equip": "Medicine Ball", "diff": "Intermediate", "sets": 3, "reps": "45s active", "rest": "15s"},

    # Functional Training
    {"name": "Farmer Walk", "category": "Functional Training", "target": "Functional", "equip": "Dumbbells", "diff": "Beginner", "sets": 3, "reps": "50m", "rest": "60s"},
    {"name": "Sled Push", "category": "Functional Training", "target": "Functional", "equip": "Prowler Sled", "diff": "Intermediate", "sets": 3, "reps": "20m", "rest": "60s"},
    {"name": "Sled Pull", "category": "Functional Training", "target": "Functional", "equip": "Prowler Sled", "diff": "Intermediate", "sets": 3, "reps": "20m", "rest": "60s"},
    {"name": "Kettlebell Swing", "category": "Functional Training", "target": "Functional", "equip": "Kettlebell", "diff": "Intermediate", "sets": 3, "reps": "12", "rest": "60s"},
    {"name": "Turkish Get Up", "category": "Functional Training", "target": "Functional", "equip": "Kettlebell", "diff": "Advanced", "sets": 3, "reps": "5 each", "rest": "60s"},
    {"name": "Tire Flip", "category": "Functional Training", "target": "Functional", "equip": "Large Tire", "diff": "Advanced", "sets": 3, "reps": "10", "rest": "60s"},
    {"name": "Sandbag Carry", "category": "Functional Training", "target": "Functional", "equip": "Sandbag", "diff": "Intermediate", "sets": 3, "reps": "50m", "rest": "60s"},
    {"name": "Functional Box Jump", "category": "Functional Training", "target": "Functional", "equip": "Plyo Box", "diff": "Intermediate", "sets": 3, "reps": "12", "rest": "60s"},
    {"name": "Agility Ladder", "category": "Functional Training", "target": "Functional", "equip": "Ladder", "diff": "Beginner", "sets": 3, "reps": "5 runs", "rest": "60s"},

    # Yoga
    {"name": "Surya Namaskar", "category": "Yoga", "target": "Yoga", "equip": "Bodyweight", "diff": "Beginner", "sets": 1, "reps": "5 rounds", "rest": "10s"},
    {"name": "Child Pose", "category": "Yoga", "target": "Yoga", "equip": "Bodyweight", "diff": "Beginner", "sets": 1, "reps": "Hold 30s", "rest": "10s"},
    {"name": "Cobra Pose", "category": "Yoga", "target": "Yoga", "equip": "Bodyweight", "diff": "Beginner", "sets": 1, "reps": "Hold 30s", "rest": "10s"},
    {"name": "Downward Dog", "category": "Yoga", "target": "Yoga", "equip": "Bodyweight", "diff": "Beginner", "sets": 1, "reps": "Hold 30s", "rest": "10s"},
    {"name": "Cat Cow Stretch", "category": "Yoga", "target": "Yoga", "equip": "Bodyweight", "diff": "Beginner", "sets": 1, "reps": "Hold 30s", "rest": "10s"},
    {"name": "Warrior Pose", "category": "Yoga", "target": "Yoga", "equip": "Bodyweight", "diff": "Beginner", "sets": 1, "reps": "Hold 30s", "rest": "10s"},
    {"name": "Triangle Pose", "category": "Yoga", "target": "Yoga", "equip": "Bodyweight", "diff": "Beginner", "sets": 1, "reps": "Hold 30s", "rest": "10s"},
    {"name": "Tree Pose", "category": "Yoga", "target": "Yoga", "equip": "Bodyweight", "diff": "Beginner", "sets": 1, "reps": "Hold 30s", "rest": "10s"},
    {"name": "Seated Forward Bend", "category": "Yoga", "target": "Yoga", "equip": "Bodyweight", "diff": "Beginner", "sets": 1, "reps": "Hold 30s", "rest": "10s"},
    {"name": "Butterfly Stretch", "category": "Yoga", "target": "Yoga", "equip": "Bodyweight", "diff": "Beginner", "sets": 1, "reps": "Hold 30s", "rest": "10s"},

    # Stretching
    {"name": "Hamstring Stretch", "category": "Stretching", "target": "Hamstrings", "equip": "Bodyweight", "diff": "Beginner", "sets": 1, "reps": "Hold 30s", "rest": "10s"},
    {"name": "Quadriceps Stretch", "category": "Stretching", "target": "Quads", "equip": "Bodyweight", "diff": "Beginner", "sets": 1, "reps": "Hold 30s", "rest": "10s"},
    {"name": "Shoulder Stretch", "category": "Stretching", "target": "Shoulders", "equip": "Bodyweight", "diff": "Beginner", "sets": 1, "reps": "Hold 30s", "rest": "10s"},
    {"name": "Chest Stretch", "category": "Stretching", "target": "Chest", "equip": "Bodyweight", "diff": "Beginner", "sets": 1, "reps": "Hold 30s", "rest": "10s"},
    {"name": "Lower Back Stretch", "category": "Stretching", "target": "Back", "equip": "Bodyweight", "diff": "Beginner", "sets": 1, "reps": "Hold 30s", "rest": "10s"},

    # Mobility
    {"name": "Hip Opener", "category": "Mobility", "target": "Hips", "equip": "Bodyweight", "diff": "Beginner", "sets": 2, "reps": "10 per side", "rest": "15s"},
    {"name": "Shoulder Dislocates", "category": "Mobility", "target": "Shoulders", "equip": "Resistance Band", "diff": "Beginner", "sets": 2, "reps": "12", "rest": "15s"},
    {"name": "Deep Squat Hold", "category": "Mobility", "target": "Hips/Ankles", "equip": "Bodyweight", "diff": "Intermediate", "sets": 2, "reps": "Hold 45s", "rest": "15s"},
    {"name": "Ankle Mobilization", "category": "Mobility", "target": "Ankles", "equip": "Bodyweight", "diff": "Beginner", "sets": 2, "reps": "15", "rest": "10s"},

    # Full Body (Beginner Full Body & Advanced Compound Lifts from docx)
    {"name": "Bodyweight Squat", "category": "Full Body", "target": "Quads/Glutes", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "15", "rest": "45s"},
    {"name": "Bodyweight Push Up", "category": "Full Body", "target": "Chest/Triceps", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "12", "rest": "45s"},
    {"name": "Dumbbell Row (Full Body)", "category": "Full Body", "target": "Back/Biceps", "equip": "Dumbbell", "diff": "Beginner", "sets": 3, "reps": "12", "rest": "45s"},
    {"name": "Dumbbell Shoulder Press (Full Body)", "category": "Full Body", "target": "Shoulders/Triceps", "equip": "Dumbbell", "diff": "Beginner", "sets": 3, "reps": "12", "rest": "45s"},
    {"name": "Plank (Full Body)", "category": "Full Body", "target": "Core", "equip": "Bodyweight", "diff": "Beginner", "sets": 3, "reps": "45s", "rest": "45s"},
    {"name": "Walking Lunges (Full Body)", "category": "Full Body", "target": "Legs", "equip": "Dumbbell", "diff": "Beginner", "sets": 3, "reps": "12 per leg", "rest": "45s"},
    {"name": "Jump Rope (Full Body)", "category": "Full Body", "target": "Cardio", "equip": "Rope", "diff": "Beginner", "sets": 3, "reps": "1 min", "rest": "30s"},
    {"name": "Barbell Squat (Full Body)", "category": "Full Body", "target": "Quads/Glutes", "equip": "Barbell", "diff": "Advanced", "sets": 4, "reps": "6-8", "rest": "90s"},
    {"name": "Overhead Press (Full Body)", "category": "Full Body", "target": "Shoulders/Triceps", "equip": "Barbell", "diff": "Advanced", "sets": 4, "reps": "6-8", "rest": "90s"},
    {"name": "Barbell Row (Full Body)", "category": "Full Body", "target": "Back/Biceps", "equip": "Barbell", "diff": "Advanced", "sets": 4, "reps": "6-8", "rest": "90s"},
    {"name": "Clean and Press", "category": "Full Body", "target": "Full Body", "equip": "Barbell", "diff": "Advanced", "sets": 4, "reps": "5", "rest": "90s"},
    {"name": "Snatch", "category": "Full Body", "target": "Full Body", "equip": "Barbell", "diff": "Advanced", "sets": 4, "reps": "3", "rest": "120s"},
    {"name": "Power Clean", "category": "Full Body", "target": "Full Body", "equip": "Barbell", "diff": "Advanced", "sets": 4, "reps": "5", "rest": "90s"},
]


def seed_exercise_database():
    print("Seeding Workout Categories...")
    category_map = {}
    for cat_data in categories:
        cat_obj, created = WorkoutCategory.objects.update_or_create(
            name=cat_data["name"],
            defaults={"description": cat_data["description"]}
        )
        category_map[cat_data["name"]] = cat_obj
        if created:
            print(f" -> Created Category: {cat_obj.name}")

    print("\nSeeding Exercise Library...")
    created_count = 0
    updated_count = 0
    for ex_data in exercises:
        cat_obj = category_map.get(ex_data["category"])
        if not cat_obj:
            continue
            
        ex_obj, created = ExerciseLibrary.objects.update_or_create(
            name=ex_data["name"],
            defaults={
                "category": cat_obj,
                "target_muscle": ex_data["target"],
                "equipment_required": ex_data["equip"],
                "difficulty_level": ex_data["diff"],
                "sets": ex_data["sets"],
                "reps": ex_data["reps"],
                "rest_time": ex_data["rest"],
                "weight_used": "Bodyweight" if ex_data["equip"] == "Bodyweight" else ""
            }
        )
        if created:
            created_count += 1
        else:
            updated_count += 1

    print(f"\nSuccessfully seeded exercises!")
    print(f"Total categories loaded: {len(category_map)}")
    print(f"Exercises Created: {created_count}")
    print(f"Exercises Updated: {updated_count}")

def seed_workout_plans():
    print("\nSeeding Workout Plans and Schedules...")
    
    # Plan 1: Beginner Full Body Workout
    p1, created = WorkoutPlan.objects.update_or_create(
        name="Beginner Full Body Workout",
        defaults={
            "description": "Full-body conditioning routine focusing on foundational strength and aerobic capacity using basic equipment and bodyweight exercises.",
            "difficulty": "Beginner",
            "duration_weeks": 4
        }
    )
    if created:
        print(f" -> Created Plan: {p1.name}")
    else:
        print(f" -> Updated Plan: {p1.name}")

    # Schedule for Monday, Wednesday, Friday
    days = ["Monday", "Wednesday", "Friday"]
    for day in days:
        sched, _ = WorkoutSchedule.objects.update_or_create(
            plan=p1,
            day_of_week=day,
            defaults={"title": "Full Body Conditioning", "notes": "Execute all exercises with controlled form."}
        )
        
        # Link exercises
        exercises_to_link = [
            ("Bodyweight Squat", 3, "15", 45, 1),
            ("Push Up", 3, "12", 45, 2),
            ("Dumbbell Row (Full Body)", 3, "12", 45, 3),
            ("Dumbbell Shoulder Press (Full Body)", 3, "12", 45, 4),
            ("Plank (Full Body)", 3, "45s", 45, 5),
            ("Walking Lunges (Full Body)", 3, "12 per leg", 45, 6),
            ("Jump Rope (Full Body)", 3, "1 min", 30, 7),
        ]
        for ex_name, sets, reps, rest, order in exercises_to_link:
            try:
                ex_obj = ExerciseLibrary.objects.get(name=ex_name)
                WorkoutScheduleExercise.objects.update_or_create(
                    schedule=sched,
                    exercise=ex_obj,
                    defaults={
                        "target_sets": sets,
                        "target_reps": reps,
                        "rest_time_seconds": rest,
                        "order": order
                    }
                )
            except ExerciseLibrary.DoesNotExist:
                # Try name without "(Full Body)" suffix
                try:
                    alt_name = ex_name.replace(" (Full Body)", "")
                    ex_obj = ExerciseLibrary.objects.get(name=alt_name)
                    WorkoutScheduleExercise.objects.update_or_create(
                        schedule=sched,
                        exercise=ex_obj,
                        defaults={
                            "target_sets": sets,
                            "target_reps": reps,
                            "rest_time_seconds": rest,
                            "order": order
                        }
                    )
                except ExerciseLibrary.DoesNotExist:
                    pass

    # Plan 2: Advanced Compound Lifts
    p2, created = WorkoutPlan.objects.update_or_create(
        name="Advanced Compound Lifts",
        defaults={
            "description": "High-intensity compound lifting split targeting pure power, structural density, and core force.",
            "difficulty": "Advanced",
            "duration_weeks": 6
        }
    )
    if created:
        print(f" -> Created Plan: {p2.name}")
    else:
        print(f" -> Updated Plan: {p2.name}")

    for day in ["Monday", "Tuesday", "Thursday", "Friday"]:
        sched, _ = WorkoutSchedule.objects.update_or_create(
            plan=p2,
            day_of_week=day,
            defaults={"title": "Compound Strength Split", "notes": "Increase weight on successive sets. Ensure a spotter is present."}
        )
        
        exercises_to_link_p2 = [
            ("Deadlift", 4, "5", 120, 1),
            ("Barbell Squat (Full Body)", 4, "6-8", 90, 2),
            ("Bench Press", 4, "6-8", 90, 3),
            ("Overhead Press (Full Body)", 4, "6-8", 90, 4),
            ("Pull Up", 4, "6-8", 90, 5),
            ("Barbell Row (Full Body)", 4, "6-8", 90, 6),
            ("Clean and Press", 4, "5", 90, 7),
            ("Snatch", 4, "3", 120, 8),
            ("Power Clean", 4, "5", 90, 9),
            ("Front Squat", 4, "6-8", 90, 10),
        ]
        for ex_name, sets, reps, rest, order in exercises_to_link_p2:
            try:
                ex_obj = ExerciseLibrary.objects.get(name=ex_name)
                WorkoutScheduleExercise.objects.update_or_create(
                    schedule=sched,
                    exercise=ex_obj,
                    defaults={
                        "target_sets": sets,
                        "target_reps": reps,
                        "rest_time_seconds": rest,
                        "order": order
                    }
                )
            except ExerciseLibrary.DoesNotExist:
                # Try fallback names without " (Full Body)" or "Flat "
                try:
                    alt_name = ex_name.replace(" (Full Body)", "").replace("Flat ", "")
                    ex_obj = ExerciseLibrary.objects.get(name=alt_name)
                    WorkoutScheduleExercise.objects.update_or_create(
                        schedule=sched,
                        exercise=ex_obj,
                        defaults={
                            "target_sets": sets,
                            "target_reps": reps,
                            "rest_time_seconds": rest,
                            "order": order
                        }
                    )
                except ExerciseLibrary.DoesNotExist:
                    pass

    print("Workout Plans seeding completed successfully!")

if __name__ == "__main__":
    seed_exercise_database()
    seed_workout_plans()
