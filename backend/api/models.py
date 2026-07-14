from django.db import models

class Role(models.Model):
    """
    Roles table matching user management specifications.
    No predefined roles should exist by default.
    """
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    )
    role_name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'roles'

    def __str__(self):
        return self.role_name

class RolePermission(models.Model):
    """
    Role Permissions table governing dynamic module access.
    """
    role = models.ForeignKey(Role, on_delete=models.CASCADE, related_name='permissions')
    module_name = models.CharField(max_length=100) # e.g. "Dashboard", "Member Management", "User Management"
    submenu_name = models.CharField(max_length=100, blank=True, null=True)
    can_view = models.BooleanField(default=False)
    can_create = models.BooleanField(default=False)
    can_edit = models.BooleanField(default=False)
    can_delete = models.BooleanField(default=False)

    class Meta:
        db_table = 'role_permissions'
        unique_together = ('role', 'module_name', 'submenu_name')

    def __str__(self):
        return f"{self.role.role_name} - {self.module_name}"

class User(models.Model):
    """
    Users table using plaintext password storage as requested.
    """
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    )
    username = models.CharField(max_length=100, unique=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(max_length=150)
    mobile_number = models.CharField(max_length=20)
    role = models.ForeignKey(Role, on_delete=models.SET_NULL, null=True, db_column='role_id', related_name='users')
    password = models.CharField(max_length=255) # plaintext storage exactly as entered
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active')
    address = models.TextField(blank=True, null=True)
    profile_picture = models.TextField(blank=True, null=True)
    qualification = models.CharField(max_length=255, blank=True, null=True)
    previous_experience = models.TextField(blank=True, null=True)
    certifications = models.TextField(blank=True, null=True)
    specializations = models.TextField(blank=True, null=True)
    employment_type = models.CharField(max_length=50, blank=True, null=True)
    aadhar_number = models.CharField(max_length=20, blank=True, null=True)
    date_of_birth = models.DateField(blank=True, null=True)
    staff_code = models.CharField(max_length=50, unique=True, blank=True, null=True)
    biometric_id = models.CharField(max_length=50, unique=True, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'users'

    def save(self, *args, **kwargs):
        if not self.staff_code or not self.biometric_id:
            super().save(*args, **kwargs)
            if not self.staff_code:
                self.staff_code = f"MUFI-STF-{self.id:04d}"
            if not self.biometric_id:
                self.biometric_id = f"3000{self.id:04d}"
            super().save(update_fields=['staff_code', 'biometric_id'])
        else:
            super().save(*args, **kwargs)

    def __str__(self):
        return self.username

class Member(models.Model):
    """
    Members table capturing essential gym details.
    """
    GENDER_CHOICES = (
        ('Male', 'Male'),
        ('Female', 'Female'),
        ('Other', 'Other'),
    )
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
        ('Pending', 'Pending'),
        ('Waiting', 'Waiting'),
    )
    member_code = models.CharField(max_length=50, unique=True, blank=True)
    biometric_id = models.CharField(max_length=50, unique=True, blank=True, null=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    gender = models.CharField(max_length=20, choices=GENDER_CHOICES)
    date_of_birth = models.DateField()
    mobile_number = models.CharField(max_length=20)
    email = models.EmailField(max_length=150)
    address = models.TextField()
    occupation = models.CharField(max_length=100, blank=True, null=True)
    emergency_contact = models.CharField(max_length=100) # Name + Phone
    joining_date = models.DateField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active')
    height = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True) # in cm
    weight = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True) # in kg
    fitness_goal = models.CharField(max_length=255, null=True, blank=True) # e.g. "Muscle Gain"
    expected_package = models.CharField(max_length=255, null=True, blank=True) # Preferred package selected by registrant
    profile_picture = models.TextField(blank=True, null=True)
    password = models.CharField(max_length=255, default='@login')
    is_first_login = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'members'

    def save(self, *args, **kwargs):
        # Auto-generate a beautiful MU-FI Member Code and Biometric ID
        if not self.member_code or not self.biometric_id:
            super().save(*args, **kwargs) # Save first to get an ID
            if not self.member_code:
                self.member_code = f"MUFI-MEM-{self.id:04d}"
            if not self.biometric_id:
                self.biometric_id = f"1000{self.id:04d}"
            # Save again with codes
            super().save(update_fields=['member_code', 'biometric_id'])
        else:
            super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.first_name} {self.last_name}"

class MembershipPackage(models.Model):
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    )
    package_name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True, null=True)
    duration_months = models.IntegerField(default=1)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'membership_packages'

    def __str__(self):
        return self.package_name

class Membership(models.Model):
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Expired', 'Expired'),
        ('Cancelled', 'Cancelled'),
    )
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='memberships')
    package = models.ForeignKey(MembershipPackage, on_delete=models.PROTECT, null=True, blank=True, related_name='memberships')
    custom_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    custom_duration_months = models.IntegerField(null=True, blank=True)
    admission_fees = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    discount_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    start_date = models.DateField()
    end_date = models.DateField()
    auto_renew = models.BooleanField(default=False)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active')
    assigned_trainer = models.ForeignKey('Trainer', on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_memberships')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'memberships'

    def __str__(self):
        pkg_name = self.package.package_name if self.package else f"Custom {self.custom_duration_months} Months"
        return f"{self.member.first_name} - {pkg_name}"

class MembershipDue(models.Model):
    STATUS_CHOICES = (
        ('Pending', 'Pending'),
        ('Paid', 'Paid'),
        ('Overdue', 'Overdue'),
    )
    membership = models.ForeignKey(Membership, on_delete=models.CASCADE, related_name='dues')
    due_date = models.DateField()
    amount_due = models.DecimalField(max_digits=10, decimal_places=2)
    amount_paid = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    payment_method = models.CharField(max_length=50, blank=True, null=True, default='Cash')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'membership_dues'

    def __str__(self):
        return f"{self.membership.member.first_name} - {self.due_date} ({self.status})"

class PersonalTrainingAssignment(models.Model):
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Expired', 'Expired'),
        ('Cancelled', 'Cancelled'),
    )
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='pt_assignments')
    trainer = models.ForeignKey('Trainer', on_delete=models.CASCADE, related_name='pt_trainees')
    start_date = models.DateField()
    end_date = models.DateField()
    amount_total = models.DecimalField(max_digits=10, decimal_places=2)
    amount_paid = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    payment_status = models.CharField(max_length=20, default='Pending') # 'Pending', 'Partial', 'Paid'
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'personal_training_assignments'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.member.first_name} assigned to {self.trainer.first_name}"

class OfferMaster(models.Model):
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    )
    offer_name = models.CharField(max_length=100, unique=True)
    discount_percentage = models.DecimalField(max_digits=5, decimal_places=2)
    start_date = models.DateField()
    end_date = models.DateField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'offer_master'

    def __str__(self):
        return self.offer_name

class PromoCodeMaster(models.Model):
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    )
    code = models.CharField(max_length=50, unique=True)
    discount_amount = models.DecimalField(max_digits=10, decimal_places=2)
    expiration_date = models.DateField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'promo_code_master'

    def __str__(self):
        return self.code

class DietMaster(models.Model):
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    )
    plan_name = models.CharField(max_length=100) # removed unique=True to allow duplicate custom names
    description = models.TextField(blank=True, null=True)
    bmi_range = models.CharField(max_length=100, blank=True, null=True)
    is_template = models.BooleanField(default=True)
    member = models.ForeignKey(Member, on_delete=models.SET_NULL, null=True, blank=True, related_name='custom_diet_plans')
    calories_target = models.IntegerField(default=2000)
    protein_grams = models.IntegerField(default=150)
    carbs_grams = models.IntegerField(default=200)
    fats_grams = models.IntegerField(default=70)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'diet_master'

    def __str__(self):
        return self.plan_name

class FoodItem(models.Model):
    CLASSIFICATION_CHOICES = (
        ('Veg', 'Veg'),
        ('Non-Veg', 'Non-Veg'),
    )
    UNIT_CHOICES = (
        ('Number', 'Number'),
        ('Gram', 'Gram'),
        ('Millilitre', 'Millilitre'),
    )
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    )
    name = models.CharField(max_length=100, unique=True)
    classification = models.CharField(max_length=20, choices=CLASSIFICATION_CHOICES, default='Veg')
    unit_type = models.CharField(max_length=20, choices=UNIT_CHOICES, default='Gram')
    serving_quantity = models.DecimalField(max_digits=8, decimal_places=2, default=1.0)
    calories = models.IntegerField(default=0)
    carbs = models.DecimalField(max_digits=8, decimal_places=2, default=0.0)
    protein = models.DecimalField(max_digits=8, decimal_places=2, default=0.0)
    fat = models.DecimalField(max_digits=8, decimal_places=2, default=0.0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'food_items'

    def __str__(self):
        return self.name

class DietMasterItem(models.Model):
    MEAL_CHOICES = (
        ('Breakfast', 'Breakfast'),
        ('Lunch', 'Lunch'),
        ('Evening Snack', 'Evening Snack'),
        ('Dinner', 'Dinner'),
    )
    DAY_CHOICES = (
        ('Mon', 'Mon'),
        ('Tues', 'Tues'),
        ('Wed', 'Wed'),
        ('Thu', 'Thu'),
        ('Fri', 'Fri'),
        ('Sat', 'Sat'),
        ('Sun', 'Sun'),
        ('All Days', 'All Days'),
    )
    diet_plan = models.ForeignKey(DietMaster, on_delete=models.CASCADE, related_name='items')
    food_item = models.ForeignKey(FoodItem, on_delete=models.CASCADE, related_name='diet_items')
    day_of_week = models.CharField(max_length=20, choices=DAY_CHOICES, default='All Days')
    meal_type = models.CharField(max_length=30, choices=MEAL_CHOICES, default='Breakfast')
    quantity = models.DecimalField(max_digits=8, decimal_places=2, default=1.0)
    calories = models.IntegerField(default=0)
    carbs = models.DecimalField(max_digits=8, decimal_places=2, default=0.0)
    protein = models.DecimalField(max_digits=8, decimal_places=2, default=0.0)
    fat = models.DecimalField(max_digits=8, decimal_places=2, default=0.0)

    class Meta:
        db_table = 'diet_master_items'

    def __str__(self):
        return f"{self.diet_plan.plan_name} - {self.meal_type} - {self.food_item.name}"

class DietAssignment(models.Model):
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
        ('Completed', 'Completed'),
    )
    diet_plan = models.ForeignKey(DietMaster, on_delete=models.CASCADE, related_name='assignments')
    member = models.ForeignKey(Member, on_delete=models.CASCADE, null=True, blank=True, related_name='diet_assignments')
    package = models.ForeignKey(MembershipPackage, on_delete=models.CASCADE, null=True, blank=True, related_name='diet_assignments')
    assigned_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active')
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'diet_assignments'

    def __str__(self):
        assignee = self.member.first_name if self.member else (self.package.package_name if self.package else "None")
        return f"Assignment: {self.diet_plan.plan_name} to {assignee}"

class CommunicationMaster(models.Model):
    CHANNEL_CHOICES = (
        ('SMS', 'SMS'),
        ('Email', 'Email'),
    )
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    )
    template_name = models.CharField(max_length=100, unique=True)
    channel = models.CharField(max_length=20, choices=CHANNEL_CHOICES, default='Email')
    subject = models.CharField(max_length=200, blank=True, null=True)
    body_template = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'communication_master'

    def __str__(self):
        return self.template_name

class PaymentGatewaySetting(models.Model):
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    )
    gateway_name = models.CharField(max_length=50, unique=True)
    client_id_key = models.TextField()
    secret_key = models.TextField()
    webhook_secret = models.CharField(max_length=255, blank=True, null=True)
    sandbox_mode = models.BooleanField(default=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'payment_gateway_settings'

    def __str__(self):
        return self.gateway_name

class Trainer(models.Model):
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    )
    EMPLOYMENT_CHOICES = (
        ('Full-Time', 'Full-Time'),
        ('Part-Time', 'Part-Time'),
    )
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(max_length=150)
    mobile_number = models.CharField(max_length=20)
    address = models.TextField()
    qualification = models.CharField(max_length=255)
    previous_experience = models.TextField(blank=True, null=True)
    certifications = models.TextField(blank=True, null=True)
    specializations = models.TextField(blank=True, null=True)
    employment_type = models.CharField(max_length=50, choices=EMPLOYMENT_CHOICES, default='Full-Time')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active')
    leave_balance = models.IntegerField(default=12)
    aadhar_number = models.CharField(max_length=20, blank=True, null=True)
    date_of_birth = models.DateField(blank=True, null=True)
    password = models.CharField(max_length=255, default='@login')
    is_first_login = models.BooleanField(default=True)
    trainer_code = models.CharField(max_length=50, unique=True, blank=True, null=True)
    biometric_id = models.CharField(max_length=50, unique=True, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'trainers'

    def save(self, *args, **kwargs):
        if not self.trainer_code or not self.biometric_id:
            super().save(*args, **kwargs)
            if not self.trainer_code:
                self.trainer_code = f"MUFI-TRN-{self.id:04d}"
            if not self.biometric_id:
                self.biometric_id = f"2000{self.id:04d}"
            super().save(update_fields=['trainer_code', 'biometric_id'])
        else:
            super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.first_name} {self.last_name}"

class TrainerSchedule(models.Model):
    SCHEDULE_CHOICES = (
        ('Weekly', 'Weekly'),
        ('Monthly', 'Monthly'),
        ('Custom', 'Custom'),
    )
    trainer = models.ForeignKey(Trainer, on_delete=models.CASCADE, related_name='schedules')
    schedule_type = models.CharField(max_length=20, choices=SCHEDULE_CHOICES, default='Weekly')
    start_date = models.DateField()
    end_date = models.DateField()
    shift_name = models.CharField(max_length=100)
    batch_or_class = models.CharField(max_length=100)
    branch = models.CharField(max_length=100)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'trainer_schedules'

    def __str__(self):
        return f"{self.trainer.first_name} - {self.shift_name} ({self.start_date} to {self.end_date})"

class TrainerAttendance(models.Model):
    STATUS_CHOICES = (
        ('Present', 'Present'),
        ('Absent', 'Absent'),
        ('Late Arrival', 'Late Arrival'),
        ('Early Departure', 'Early Departure'),
    )
    trainer = models.ForeignKey(Trainer, on_delete=models.CASCADE, related_name='attendances')
    date = models.DateField()
    check_in = models.TimeField(null=True, blank=True)
    check_out = models.TimeField(null=True, blank=True)
    working_hours = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Present')
    biometric_log = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'trainer_attendance'
        unique_together = ('trainer', 'date')

    def __str__(self):
        return f"{self.trainer.first_name} - {self.date} ({self.status})"

class TrainerLeave(models.Model):
    STATUS_CHOICES = (
        ('Pending', 'Pending'),
        ('Approved', 'Approved'),
        ('Rejected', 'Rejected'),
    )
    trainer = models.ForeignKey(Trainer, on_delete=models.CASCADE, related_name='leaves')
    leave_type = models.CharField(max_length=100)
    start_date = models.DateField()
    end_date = models.DateField()
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    applied_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'trainer_leaves'

    def __str__(self):
        return f"{self.trainer.first_name} - {self.leave_type} ({self.status})"

class MemberQuery(models.Model):
    QUERY_TYPE_CHOICES = (
        ('Attendance Issues', 'Attendance Issues'),
        ('Biometric Access Problems', 'Biometric Access Problems'),
        ('Diet Plans', 'Diet Plans'),
        ('Training Schedules', 'Training Schedules'),
        ('Membership Concerns', 'Membership Concerns'),
        ('General Gym Services', 'General Gym Services'),
    )
    STATUS_CHOICES = (
        ('Pending', 'Pending'),
        ('In Progress', 'In Progress'),
        ('Resolved', 'Resolved'),
    )
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='queries')
    query_type = models.CharField(max_length=50, choices=QUERY_TYPE_CHOICES, default='General Gym Services')
    subject = models.CharField(max_length=255)
    message = models.TextField()
    assigned_trainer = models.ForeignKey(Trainer, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_queries')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    response = models.TextField(blank=True, null=True)
    responded_by = models.CharField(max_length=150, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'member_queries'

    def __str__(self):
        return f"{self.member.first_name} - {self.query_type} ({self.status})"

class MemberAttendance(models.Model):
    STATUS_CHOICES = (
        ('Present', 'Present'),
        ('Absent', 'Absent'),
    )
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='attendances')
    date = models.DateField()
    check_in = models.TimeField()
    check_out = models.TimeField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Present')
    biometric_log = models.TextField(blank=True, null=True)
    is_violation = models.BooleanField(default=False)
    violation_details = models.CharField(max_length=255, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'member_attendance'
        unique_together = ('member', 'date')

    def __str__(self):
        return f"{self.member.first_name} - {self.date} ({self.status})"

class AccountLedger(models.Model):
    TRANSACTION_TYPE_CHOICES = (
        ('Credit', 'Credit'),
        ('Debit', 'Debit'),
    )
    invoice_number = models.CharField(max_length=50, unique=True, blank=True)
    date = models.DateField()
    recipient_name = models.CharField(max_length=255)
    transaction_type = models.CharField(max_length=20, choices=TRANSACTION_TYPE_CHOICES)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    opening_balance = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    closing_balance = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    payment_handler = models.CharField(max_length=150)
    remarks = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'account_ledger'

    def save(self, *args, **kwargs):
        if not self.id:  # Only on creation
            from decimal import Decimal
            self.amount = Decimal(str(self.amount))
            latest = AccountLedger.objects.order_by('-id').first()
            self.opening_balance = latest.closing_balance if latest else Decimal("0.00")
            if self.transaction_type == 'Credit':
                self.closing_balance = self.opening_balance + self.amount
            else:
                self.closing_balance = self.opening_balance - self.amount
        
        if not self.invoice_number:
            super().save(*args, **kwargs)
            self.invoice_number = f"MUFI-TXN-{self.id:05d}"
            super().save(update_fields=['invoice_number'])
        else:
            super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.invoice_number} - {self.transaction_type} ({self.amount})"

class StaffAttendance(models.Model):
    STATUS_CHOICES = (
        ('Present', 'Present'),
        ('Absent', 'Absent'),
        ('Late Arrival', 'Late Arrival'),
        ('Early Departure', 'Early Departure'),
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='attendances')
    date = models.DateField()
    check_in = models.TimeField(null=True, blank=True)
    check_out = models.TimeField(null=True, blank=True)
    working_hours = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Present')
    biometric_log = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'staff_attendance'
        unique_together = ('user', 'date')

    def __str__(self):
        return f"Staff {self.user.username} - {self.date} ({self.status})"

class AttendanceCorrection(models.Model):
    ATTENDANCE_TYPE_CHOICES = (
        ('Member', 'Member'),
        ('Trainer', 'Trainer'),
        ('Staff', 'Staff'),
    )
    CORRECTION_STATUS_CHOICES = (
        ('Pending', 'Pending'),
        ('Approved', 'Approved'),
        ('Rejected', 'Rejected'),
    )
    attendance_type = models.CharField(max_length=20, choices=ATTENDANCE_TYPE_CHOICES)
    record_id = models.IntegerField(null=True, blank=True)  # ID of existing record if updating
    entity_id = models.IntegerField()  # ID of Member / Trainer / User
    date = models.DateField()
    check_in = models.TimeField(null=True, blank=True)
    check_out = models.TimeField(null=True, blank=True)
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=CORRECTION_STATUS_CHOICES, default='Pending')
    created_by = models.CharField(max_length=150)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'attendance_corrections'

    def __str__(self):
        return f"Correction ({self.attendance_type}) for ID {self.entity_id} on {self.date} ({self.status})"

class BiometricSyncLog(models.Model):
    SYNC_STATUS_CHOICES = (
        ('Success', 'Success'),
        ('Failed', 'Failed'),
    )
    timestamp = models.DateTimeField(auto_now_add=True)
    records_synced = models.IntegerField(default=0)
    status = models.CharField(max_length=20, choices=SYNC_STATUS_CHOICES, default='Success')
    error_message = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'biometric_sync_logs'

    def __str__(self):
        return f"Sync Log {self.timestamp} - {self.status} ({self.records_synced} synced)"

# ---------------------------------------------------------
# WORKOUT MODULE MODELS
# ---------------------------------------------------------

class WorkoutCategory(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'workout_categories'

    def __str__(self):
        return self.name

class ExerciseLibrary(models.Model):
    DIFFICULTY_CHOICES = (
        ('Beginner', 'Beginner'),
        ('Intermediate', 'Intermediate'),
        ('Advanced', 'Advanced'),
    )
    name = models.CharField(max_length=200, unique=True)
    category = models.ForeignKey(WorkoutCategory, on_delete=models.SET_NULL, null=True, blank=True, related_name='exercises')
    target_muscle = models.CharField(max_length=100, blank=True, null=True)
    equipment_required = models.CharField(max_length=100, blank=True, null=True, help_text="e.g., Barbell, Dumbbells, Bodyweight")
    difficulty_level = models.CharField(max_length=20, choices=DIFFICULTY_CHOICES, default='Beginner')
    instructions = models.TextField(blank=True, null=True)
    media_url = models.URLField(blank=True, null=True, help_text="Link to exercise video")
    image_url = models.URLField(blank=True, null=True, help_text="Link to exercise image/thumbnail")
    sets = models.IntegerField(default=3, help_text="Default number of sets")
    reps = models.CharField(max_length=50, default="12", help_text="e.g., '12', '8-12'")
    rest_time = models.CharField(max_length=50, default="60s", help_text="e.g., '60s', '2 min'")
    weight_used = models.CharField(max_length=50, blank=True, null=True, help_text="e.g., '20kg', 'Bodyweight'")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'exercise_library'

    def __str__(self):
        return self.name

class WorkoutPlan(models.Model):
    DIFFICULTY_CHOICES = (
        ('Beginner', 'Beginner'),
        ('Intermediate', 'Intermediate'),
        ('Advanced', 'Advanced'),
    )
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True, null=True)
    difficulty = models.CharField(max_length=20, choices=DIFFICULTY_CHOICES, default='Beginner')
    duration_weeks = models.IntegerField(default=4)
    created_by = models.ForeignKey(Trainer, on_delete=models.SET_NULL, null=True, blank=True, related_name='created_plans')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'workout_plans'

    def __str__(self):
        return self.name

class WorkoutSchedule(models.Model):
    DAY_CHOICES = (
        ('Monday', 'Monday'),
        ('Tuesday', 'Tuesday'),
        ('Wednesday', 'Wednesday'),
        ('Thursday', 'Thursday'),
        ('Friday', 'Friday'),
        ('Saturday', 'Saturday'),
        ('Sunday', 'Sunday'),
    )
    plan = models.ForeignKey(WorkoutPlan, on_delete=models.CASCADE, related_name='schedules')
    day_of_week = models.CharField(max_length=10, choices=DAY_CHOICES, default='Monday')
    title = models.CharField(max_length=200, help_text="e.g., Chest + Triceps, Rest Day")
    notes = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'workout_schedules'
        ordering = ['plan', 'day_of_week']

    def __str__(self):
        return f"{self.plan.name} - {self.day_of_week}: {self.title}"

class WorkoutScheduleExercise(models.Model):
    schedule = models.ForeignKey(WorkoutSchedule, on_delete=models.CASCADE, related_name='exercises')
    exercise = models.ForeignKey(ExerciseLibrary, on_delete=models.CASCADE)
    target_sets = models.IntegerField(default=3)
    target_reps = models.CharField(max_length=50, default="10", help_text="e.g., '10', '8-12', 'to failure'")
    rest_time_seconds = models.IntegerField(default=60)
    order = models.IntegerField(default=1)

    class Meta:
        db_table = 'workout_schedule_exercises'
        ordering = ['schedule', 'order']

    def __str__(self):
        return f"{self.schedule.title} - {self.exercise.name}"

class MemberWorkoutAssignment(models.Model):
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='workout_assignments')
    plan = models.ForeignKey(WorkoutPlan, on_delete=models.CASCADE)
    start_date = models.DateField()
    end_date = models.DateField(blank=True, null=True)
    assigned_by = models.ForeignKey(Trainer, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'member_workout_assignments'

    def __str__(self):
        return f"{self.member.first_name} - {self.plan.name}"

class WorkoutSession(models.Model):
    STATUS_CHOICES = (
        ('Planned', 'Planned'),
        ('In Progress', 'In Progress'),
        ('Completed', 'Completed'),
    )
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='workout_sessions')
    schedule = models.ForeignKey(WorkoutSchedule, on_delete=models.SET_NULL, null=True, blank=True)
    date = models.DateField()
    start_time = models.TimeField(blank=True, null=True)
    end_time = models.TimeField(blank=True, null=True)
    duration_minutes = models.IntegerField(blank=True, null=True)
    calories_burned = models.IntegerField(blank=True, null=True)
    completion_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0.00)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Planned')
    notes = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'workout_sessions'
        ordering = ['-date']

    def __str__(self):
        return f"{self.member.first_name} - {self.date} ({self.status})"

class WorkoutSessionLog(models.Model):
    session = models.ForeignKey(WorkoutSession, on_delete=models.CASCADE, related_name='logs')
    exercise = models.ForeignKey(ExerciseLibrary, on_delete=models.CASCADE)
    actual_sets = models.IntegerField(default=0)
    actual_reps = models.CharField(max_length=50, blank=True, null=True)
    weight_used = models.CharField(max_length=50, blank=True, null=True, help_text="e.g., '20kg', 'Bodyweight'")
    rest_time_taken = models.IntegerField(blank=True, null=True, help_text="Rest time taken in seconds")
    is_completed = models.BooleanField(default=False)

    class Meta:
        db_table = 'workout_session_logs'

    def __str__(self):
        return f"{self.session} - {self.exercise.name}"

class PersonalRecord(models.Model):
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='personal_records')
    exercise = models.ForeignKey(ExerciseLibrary, on_delete=models.CASCADE)
    record_type = models.CharField(max_length=100, help_text="e.g., 'Max Weight', 'Longest Duration', 'Max Reps'")
    record_value = models.DecimalField(max_digits=10, decimal_places=2, help_text="The numeric value of the record")
    achieved_on = models.DateField(auto_now_add=True)

    class Meta:
        db_table = 'personal_records'
        ordering = ['-achieved_on']

    def __str__(self):
        return f"{self.member.first_name} - {self.exercise.name} ({self.record_value})"

class MemberBodyMeasurement(models.Model):
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='body_measurements')
    date = models.DateField(auto_now_add=True)
    weight_kg = models.DecimalField(max_digits=5, decimal_places=2)
    body_fat_percentage = models.DecimalField(max_digits=5, decimal_places=2, blank=True, null=True)
    notes = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'member_body_measurements'
        ordering = ['-date']

    def __str__(self):
        return f"{self.member.first_name} - {self.date} ({self.weight_kg}kg)"

# ---------------------------------------------------------
# WEBSITE MANAGEMENT MODULE MODELS
# ---------------------------------------------------------

class WebsiteSetting(models.Model):
    gym_name = models.CharField(max_length=200, default="Muscle Fitness Studio")
    address = models.TextField(default="No. 4 & 5, ICICI Bank Building, Mosque Street, Sarathy Nagar, Saidapet, Chennai, Tamil Nadu – 600015")
    google_maps_link = models.TextField(default="https://maps.google.com/maps?vet=10CAAQoqAOahcKEwjQ0OKO2J2VAxUAAAAAHQAAAAAQDA")
    phone = models.CharField(max_length=50, default="+91 98411 17337")
    email = models.EmailField(default="musclefitness@gmail.com")
    facebook_link = models.URLField(blank=True, null=True)
    instagram_link = models.URLField(blank=True, null=True)
    twitter_link = models.URLField(blank=True, null=True)
    announcement_text = models.CharField(max_length=500, blank=True, null=True, help_text="Text for the scrolling marquee")
    is_announcement_active = models.BooleanField(default=True)
    hero_video = models.TextField(blank=True, null=True, help_text="Base64 or URL of the hero video")
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'website_settings'

    def __str__(self):
        return self.gym_name

class WebsiteBanner(models.Model):
    MEDIA_CHOICES = (
        ('Image', 'Image'),
        ('Video', 'Video'),
    )
    title = models.CharField(max_length=200, blank=True, null=True)
    subtitle = models.TextField(blank=True, null=True)
    media_type = models.CharField(max_length=20, choices=MEDIA_CHOICES, default='Image')
    media_url = models.TextField() # Base64 or URL
    order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'website_banners'
        ordering = ['order', '-created_at']

    def __str__(self):
        return self.title if self.title else f"Banner {self.id}"

class WebsiteGallery(models.Model):
    MEDIA_CHOICES = (
        ('Image', 'Image'),
        ('Video', 'Video'),
    )
    title = models.CharField(max_length=200, blank=True, null=True)
    media_type = models.CharField(max_length=20, choices=MEDIA_CHOICES, default='Image')
    media_url = models.TextField() # Base64 or URL
    order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'website_gallery'
        ordering = ['order', '-created_at']

    def __str__(self):
        return self.title if self.title else f"Gallery Media {self.id}"

class WebsiteTestimonial(models.Model):
    member_name = models.CharField(max_length=150)
    role = models.CharField(max_length=100, blank=True, null=True, default="Member")
    review = models.TextField()
    rating = models.IntegerField(default=5) # 1 to 5
    profile_picture = models.TextField(blank=True, null=True) # Base64 or URL
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'website_testimonials'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.member_name} - {self.rating} Stars"

class WebsiteEnquiry(models.Model):
    STATUS_CHOICES = (
        ('New', 'New'),
        ('Read', 'Read'),
        ('Replied', 'Replied'),
        ('Closed', 'Closed'),
    )
    full_name = models.CharField(max_length=150)
    mobile_number = models.CharField(max_length=20)
    email = models.EmailField()
    subject = models.CharField(max_length=250)
    message = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='New')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'website_enquiries'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.full_name} - {self.subject} ({self.status})"
