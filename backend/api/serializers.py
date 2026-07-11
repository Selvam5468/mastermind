from rest_framework import serializers
from .models import (
    Role, RolePermission, User, Member, MembershipPackage, Membership, MembershipDue,
    PersonalTrainingAssignment, OfferMaster, PromoCodeMaster, DietMaster, CommunicationMaster, PaymentGatewaySetting,
    Trainer, TrainerSchedule, TrainerAttendance, TrainerLeave,
    FoodItem, DietMasterItem, DietAssignment,
    MemberQuery, MemberAttendance, AccountLedger,
    StaffAttendance, AttendanceCorrection, BiometricSyncLog,
    WorkoutCategory, ExerciseLibrary, WorkoutPlan, WorkoutSchedule, 
    WorkoutScheduleExercise, MemberWorkoutAssignment, WorkoutSession, WorkoutSessionLog,
    PersonalRecord, MemberBodyMeasurement,
    WebsiteSetting, WebsiteBanner, WebsiteGallery, WebsiteTestimonial, WebsiteEnquiry
)

class RolePermissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = RolePermission
        fields = '__all__'
        read_only_fields = ('role',)

class RoleSerializer(serializers.ModelSerializer):
    permissions = RolePermissionSerializer(many=True, required=False)

    class Meta:
        model = Role
        fields = '__all__'

    def create(self, validated_data):
        # Pop permissions from validated_data to avoid django reverse-relation assignment error
        validated_data.pop('permissions', None)
        # Extract permissions array from raw request context
        permissions_data = self.context.get('request').data.get('permissions', [])
        role = Role.objects.create(**validated_data)
        
        for perm in permissions_data:
            # Strip role foreign keys if present in sub-arguments to prevent conflicts
            perm.pop('role', None)
            RolePermission.objects.create(role=role, **perm)
        return role

    def update(self, instance, validated_data):
        validated_data.pop('permissions', None)
        permissions_data = self.context.get('request').data.get('permissions', [])
        
        # Update Role details
        instance.role_name = validated_data.get('role_name', instance.role_name)
        instance.description = validated_data.get('description', instance.description)
        instance.status = validated_data.get('status', instance.status)
        instance.save()

        # Update associated permissions: delete previous maps and re-insert new matrix state
        if permissions_data is not None:
            instance.permissions.all().delete()
            for perm in permissions_data:
                perm.pop('role', None)
                RolePermission.objects.create(role=instance, **perm)
        
        return instance

class UserSerializer(serializers.ModelSerializer):
    role_name = serializers.CharField(source='role.role_name', read_only=True)
    username = serializers.CharField(required=False, allow_blank=True)
    password = serializers.CharField(required=False, allow_blank=True)
    
    class Meta:
        model = User
        fields = '__all__'

class MemberSerializer(serializers.ModelSerializer):
    class Meta:
        model = Member
        fields = '__all__'
        read_only_fields = ('member_code',)

class MembershipPackageSerializer(serializers.ModelSerializer):
    class Meta:
        model = MembershipPackage
        fields = '__all__'

class MembershipSerializer(serializers.ModelSerializer):
    member_name = serializers.CharField(source='member.__str__', read_only=True)
    member_code = serializers.CharField(source='member.member_code', read_only=True)
    member_gender = serializers.CharField(source='member.gender', read_only=True)
    package_name = serializers.SerializerMethodField()
    price = serializers.SerializerMethodField()
    assigned_trainer_name = serializers.SerializerMethodField()

    class Meta:
        model = Membership
        fields = '__all__'
        read_only_fields = ('end_date',)

    def get_package_name(self, obj):
        if obj.package:
            return obj.package.package_name
        return f"Custom {obj.custom_duration_months} Months"

    def get_price(self, obj):
        if obj.package:
            return obj.package.price
        return obj.custom_price

    def get_assigned_trainer_name(self, obj):
        if obj.assigned_trainer:
            return f"{obj.assigned_trainer.first_name} {obj.assigned_trainer.last_name}"
        return "None"

class MembershipDueSerializer(serializers.ModelSerializer):
    member_name = serializers.CharField(source='membership.member.__str__', read_only=True)
    member_code = serializers.CharField(source='membership.member.member_code', read_only=True)
    package_name = serializers.SerializerMethodField()

    class Meta:
        model = MembershipDue
        fields = '__all__'

    def get_package_name(self, obj):
        if obj.membership.package:
            return obj.membership.package.package_name
        return f"Custom {obj.membership.custom_duration_months} Months"

class PersonalTrainingAssignmentSerializer(serializers.ModelSerializer):
    member_name = serializers.CharField(source='member.first_name', read_only=True)
    trainer_name = serializers.CharField(source='trainer.first_name', read_only=True)

    class Meta:
        model = PersonalTrainingAssignment
        fields = '__all__'

class OfferMasterSerializer(serializers.ModelSerializer):
    class Meta:
        model = OfferMaster
        fields = '__all__'

class PromoCodeMasterSerializer(serializers.ModelSerializer):
    class Meta:
        model = PromoCodeMaster
        fields = '__all__'

class FoodItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = FoodItem
        fields = '__all__'

class DietMasterItemSerializer(serializers.ModelSerializer):
    food_name = serializers.CharField(source='food_item.name', read_only=True)
    food_classification = serializers.CharField(source='food_item.classification', read_only=True)
    food_unit_type = serializers.CharField(source='food_item.unit_type', read_only=True)
    food_serving_quantity = serializers.DecimalField(source='food_item.serving_quantity', max_digits=8, decimal_places=2, read_only=True)

    class Meta:
        model = DietMasterItem
        fields = '__all__'
        read_only_fields = ('diet_plan', 'calories', 'carbs', 'protein', 'fat')

class DietMasterSerializer(serializers.ModelSerializer):
    items = DietMasterItemSerializer(many=True, required=False)

    class Meta:
        model = DietMaster
        fields = '__all__'
        read_only_fields = ('calories_target', 'protein_grams', 'carbs_grams', 'fats_grams')

    member_name = serializers.SerializerMethodField()

    def get_member_name(self, obj):
        if obj.member:
            return f"{obj.member.first_name} {obj.member.last_name}"
        return None

    def create(self, validated_data):
        validated_data.pop('items', None)
        # Extract raw items array from request context
        items_data = self.context.get('request').data.get('items', [])
        diet_plan = DietMaster.objects.create(**validated_data)
        
        total_calories = 0
        total_protein = 0.0
        total_carbs = 0.0
        total_fat = 0.0

        for item_data in items_data:
            food_id = item_data.get('food_item')
            food = FoodItem.objects.get(id=food_id)
            qty = float(item_data.get('quantity') or 1.0)
            
            cal = int(float(food.calories) * qty)
            carb = float(food.carbs) * qty
            prot = float(food.protein) * qty
            fat = float(food.fat) * qty

            total_calories += cal
            total_protein += prot
            total_carbs += carb
            total_fat += fat

            DietMasterItem.objects.create(
                diet_plan=diet_plan,
                food_item=food,
                day_of_week=item_data.get('day_of_week', 'All Days'),
                meal_type=item_data.get('meal_type', 'Breakfast'),
                quantity=qty,
                calories=cal,
                carbs=carb,
                protein=prot,
                fat=fat
            )
        
        # Cache totals on parent record
        diet_plan.calories_target = total_calories
        diet_plan.protein_grams = int(total_protein)
        diet_plan.carbs_grams = int(total_carbs)
        diet_plan.fats_grams = int(total_fat)
        diet_plan.save()
        return diet_plan

    def update(self, instance, validated_data):
        validated_data.pop('items', None)
        instance.plan_name = validated_data.get('plan_name', instance.plan_name)
        instance.description = validated_data.get('description', instance.description)
        instance.bmi_range = validated_data.get('bmi_range', instance.bmi_range)
        instance.is_template = validated_data.get('is_template', instance.is_template)
        instance.member = validated_data.get('member', instance.member)
        instance.status = validated_data.get('status', instance.status)
        instance.save()

        items_data = self.context.get('request').data.get('items')
        if items_data is not None:
            instance.items.all().delete()
            total_calories = 0
            total_protein = 0.0
            total_carbs = 0.0
            total_fat = 0.0

            for item_data in items_data:
                food_id = item_data.get('food_item')
                food = FoodItem.objects.get(id=food_id)
                qty = float(item_data.get('quantity') or 1.0)

                cal = int(float(food.calories) * qty)
                carb = float(food.carbs) * qty
                prot = float(food.protein) * qty
                fat = float(food.fat) * qty

                total_calories += cal
                total_protein += prot
                total_carbs += carb
                total_fat += fat

                DietMasterItem.objects.create(
                    diet_plan=instance,
                    food_item=food,
                    day_of_week=item_data.get('day_of_week', 'All Days'),
                    meal_type=item_data.get('meal_type', 'Breakfast'),
                    quantity=qty,
                    calories=cal,
                    carbs=carb,
                    protein=prot,
                    fat=fat
                )

            instance.calories_target = total_calories
            instance.protein_grams = int(total_protein)
            instance.carbs_grams = int(total_carbs)
            instance.fats_grams = int(total_fat)
            instance.save()

        return instance

class DietAssignmentSerializer(serializers.ModelSerializer):
    diet_plan_name = serializers.CharField(source='diet_plan.plan_name', read_only=True)
    member_name = serializers.SerializerMethodField()
    member_code = serializers.CharField(source='member.member_code', read_only=True)
    package_name = serializers.CharField(source='package.package_name', read_only=True)

    class Meta:
        model = DietAssignment
        fields = '__all__'

    def get_member_name(self, obj):
        if obj.member:
            return f"{obj.member.first_name} {obj.member.last_name}"
        return None

class CommunicationMasterSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommunicationMaster
        fields = '__all__'

class PaymentGatewaySettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentGatewaySetting
        fields = '__all__'

class TrainerSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    class Meta:
        model = Trainer
        fields = '__all__'
    def get_full_name(self, obj):
        return f"{obj.first_name} {obj.last_name}"

class TrainerScheduleSerializer(serializers.ModelSerializer):
    trainer_name = serializers.SerializerMethodField()
    class Meta:
        model = TrainerSchedule
        fields = '__all__'
    def get_trainer_name(self, obj):
        return f"{obj.trainer.first_name} {obj.trainer.last_name}"

class TrainerAttendanceSerializer(serializers.ModelSerializer):
    trainer_name = serializers.SerializerMethodField()
    class Meta:
        model = TrainerAttendance
        fields = '__all__'
    def get_trainer_name(self, obj):
        return f"{obj.trainer.first_name} {obj.trainer.last_name}"

class TrainerLeaveSerializer(serializers.ModelSerializer):
    trainer_name = serializers.SerializerMethodField()
    class Meta:
        model = TrainerLeave
        fields = '__all__'
    def get_trainer_name(self, obj):
        return f"{obj.trainer.first_name} {obj.trainer.last_name}"

class MemberQuerySerializer(serializers.ModelSerializer):
    member_name = serializers.SerializerMethodField()
    member_code = serializers.CharField(source='member.member_code', read_only=True)
    trainer_name = serializers.SerializerMethodField()

    class Meta:
        model = MemberQuery
        fields = '__all__'

    def get_member_name(self, obj):
        return f"{obj.member.first_name} {obj.member.last_name}"

    def get_trainer_name(self, obj):
        if obj.assigned_trainer:
            return f"{obj.assigned_trainer.first_name} {obj.assigned_trainer.last_name}"
        return "Admin / Unassigned"

class MemberAttendanceSerializer(serializers.ModelSerializer):
    member_name = serializers.SerializerMethodField()
    member_code = serializers.CharField(source='member.member_code', read_only=True)

    class Meta:
        model = MemberAttendance
        fields = '__all__'

    def get_member_name(self, obj):
        return f"{obj.member.first_name} {obj.member.last_name}"

class AccountLedgerSerializer(serializers.ModelSerializer):
    class Meta:
        model = AccountLedger
        fields = '__all__'

class StaffAttendanceSerializer(serializers.ModelSerializer):
    staff_name = serializers.SerializerMethodField()
    class Meta:
        model = StaffAttendance
        fields = '__all__'
    def get_staff_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}"

class AttendanceCorrectionSerializer(serializers.ModelSerializer):
    entity_name = serializers.SerializerMethodField()
    class Meta:
        model = AttendanceCorrection
        fields = '__all__'
    def get_entity_name(self, obj):
        if obj.attendance_type == 'Member':
            m = Member.objects.filter(id=obj.entity_id).first()
            return f"{m.first_name} {m.last_name}" if m else "Unknown Member"
        elif obj.attendance_type == 'Trainer':
            t = Trainer.objects.filter(id=obj.entity_id).first()
            return f"{t.first_name} {t.last_name}" if t else "Unknown Trainer"
        else:
            u = User.objects.filter(id=obj.entity_id).first()
            return f"{u.first_name} {u.last_name}" if u else "Unknown Staff"

class BiometricSyncLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = BiometricSyncLog
        fields = '__all__'

# ---------------------------------------------------------
# WORKOUT MODULE SERIALIZERS
# ---------------------------------------------------------

class WorkoutCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = WorkoutCategory
        fields = '__all__'

class ExerciseLibrarySerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = ExerciseLibrary
        fields = '__all__'

class WorkoutScheduleExerciseSerializer(serializers.ModelSerializer):
    exercise_name = serializers.CharField(source='exercise.name', read_only=True)
    target_muscle = serializers.CharField(source='exercise.target_muscle', read_only=True)

    class Meta:
        model = WorkoutScheduleExercise
        fields = '__all__'

class WorkoutScheduleSerializer(serializers.ModelSerializer):
    exercises = WorkoutScheduleExerciseSerializer(many=True, read_only=True)

    class Meta:
        model = WorkoutSchedule
        fields = '__all__'

class WorkoutPlanSerializer(serializers.ModelSerializer):
    schedules = WorkoutScheduleSerializer(many=True, read_only=True)
    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = WorkoutPlan
        fields = '__all__'

    def get_created_by_name(self, obj):
        if obj.created_by:
            return f"{obj.created_by.first_name} {obj.created_by.last_name}"
        return "Admin"

class MemberWorkoutAssignmentSerializer(serializers.ModelSerializer):
    plan_name = serializers.CharField(source='plan.name', read_only=True)
    member_name = serializers.SerializerMethodField()
    assigned_by_name = serializers.SerializerMethodField()

    class Meta:
        model = MemberWorkoutAssignment
        fields = '__all__'

    def get_member_name(self, obj):
        return f"{obj.member.first_name} {obj.member.last_name}"

    def get_assigned_by_name(self, obj):
        if obj.assigned_by:
            return f"{obj.assigned_by.first_name} {obj.assigned_by.last_name}"
        return "Admin"

class WorkoutSessionLogSerializer(serializers.ModelSerializer):
    exercise_name = serializers.CharField(source='exercise.name', read_only=True)

    class Meta:
        model = WorkoutSessionLog
        fields = '__all__'

class WorkoutSessionSerializer(serializers.ModelSerializer):
    logs = WorkoutSessionLogSerializer(many=True, read_only=True)
    member_name = serializers.SerializerMethodField()
    schedule_title = serializers.CharField(source='schedule.title', read_only=True)

    class Meta:
        model = WorkoutSession
        fields = '__all__'

    def get_member_name(self, obj):
        return f"{obj.member.first_name} {obj.member.last_name}"

class PersonalRecordSerializer(serializers.ModelSerializer):
    exercise_name = serializers.CharField(source='exercise.name', read_only=True)
    member_name = serializers.SerializerMethodField()

    class Meta:
        model = PersonalRecord
        fields = '__all__'

    def get_member_name(self, obj):
        return f"{obj.member.first_name} {obj.member.last_name}"

class MemberBodyMeasurementSerializer(serializers.ModelSerializer):
    member_name = serializers.SerializerMethodField()

    class Meta:
        model = MemberBodyMeasurement
        fields = '__all__'

    def get_member_name(self, obj):
        return f"{obj.member.first_name} {obj.member.last_name}"

# ---------------------------------------------------------
# WEBSITE MANAGEMENT MODULE SERIALIZERS
# ---------------------------------------------------------

class WebsiteSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = WebsiteSetting
        fields = '__all__'

class WebsiteBannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = WebsiteBanner
        fields = '__all__'

class WebsiteGallerySerializer(serializers.ModelSerializer):
    class Meta:
        model = WebsiteGallery
        fields = '__all__'

class WebsiteTestimonialSerializer(serializers.ModelSerializer):
    class Meta:
        model = WebsiteTestimonial
        fields = '__all__'

class WebsiteEnquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = WebsiteEnquiry
        fields = '__all__'
