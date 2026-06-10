import base64
import json
import time
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, viewsets
from .models import (
    Role, RolePermission, User, Member, MembershipPackage, Membership, MembershipDue,
    OfferMaster, PromoCodeMaster, DietMaster, CommunicationMaster, PaymentGatewaySetting,
    Trainer, TrainerSchedule, TrainerAttendance, TrainerLeave,
    FoodItem, DietMasterItem, DietAssignment, MemberQuery, MemberAttendance, AccountLedger,
    StaffAttendance, AttendanceCorrection, BiometricSyncLog
)
from .serializers import (
    RoleSerializer, RolePermissionSerializer, UserSerializer, MemberSerializer, 
    MembershipPackageSerializer, MembershipSerializer, MembershipDueSerializer,
    OfferMasterSerializer, PromoCodeMasterSerializer, DietMasterSerializer, 
    CommunicationMasterSerializer, PaymentGatewaySettingSerializer,
    TrainerSerializer, TrainerScheduleSerializer, TrainerAttendanceSerializer, TrainerLeaveSerializer,
    FoodItemSerializer, DietAssignmentSerializer, MemberQuerySerializer, MemberAttendanceSerializer,
    AccountLedgerSerializer, StaffAttendanceSerializer, AttendanceCorrectionSerializer, BiometricSyncLogSerializer
)

def base64url_encode(payload_dict):
    """
    Encode a dictionary into a base64-url encoded string matching JWT spec.
    """
    json_str = json.dumps(payload_dict, separators=(',', ':'))
    encoded = base64.urlsafe_b64encode(json_str.encode('utf-8')).decode('utf-8')
    return encoded.rstrip('=')  # Remove padding for JWT spec

class LoginView(APIView):
    """
    Refactored LoginView to support database-driven plain-text authentication.
    Falls back to static master admin login if the requested user is not found in the DB.
    Also supports Trainer and Member logins by mobile number.
    """
    authentication_classes = []  # Public endpoint
    permission_classes = []      # Public endpoint

    def post(self, request, *args, **kwargs):
        username = request.data.get('username')
        password = request.data.get('password')

        if not username or not password:
            return Response(
                {"error": "Both username and password are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user_data = None
        permissions = {}

        # 1. Search for staff user in database
        db_user = User.objects.filter(username=username, password=password, status='Active').first()
        
        if db_user:
            # Grant full admin/staff permissions to ALL staff users!
            permissions = {
                "Dashboard": ["View", "Create", "Edit", "Delete"],
                "Member Management": ["View", "Create", "Edit", "Delete"],
                "Member Management/Members": ["View", "Create", "Edit", "Delete"],
                "Member Management/Memberships": ["View", "Create", "Edit", "Delete"],
                "Staff Management": ["View", "Create", "Edit", "Delete"],
                "Accounts Management": ["View", "Create", "Edit", "Delete"],
                "Accounts Management/Account Ledger": ["View", "Create", "Edit", "Delete"],
                "Diet Management": ["View", "Create", "Edit", "Delete"],
                "Diet Management/Diet Master": ["View", "Create", "Edit", "Delete"],
                "Diet Management/Prepare Diet Chart": ["View", "Create", "Edit", "Delete"],
                "Diet Management/Diet Assignment": ["View", "Create", "Edit", "Delete"],
                "Diet Management/Diet Reports": ["View", "Create", "Edit", "Delete"],
                "Settings": ["View", "Create", "Edit", "Delete"]
            }
            
            user_data = {
                "username": db_user.username,
                "role": db_user.role.role_name if db_user.role else "Staff",
                "name": f"{db_user.first_name} {db_user.last_name}",
                "is_first_login": False
            }
            # Add trainer_id if a corresponding Trainer profile exists
            db_trainer = Trainer.objects.filter(mobile_number=db_user.mobile_number).first()
            if db_trainer:
                user_data["trainer_id"] = db_trainer.id
        
        # 2. Search for Trainer in database
        else:
            db_trainer = Trainer.objects.filter(mobile_number=username, password=password, status='Active').first()
            if db_trainer:
                permissions = {
                    "Dashboard": ["View", "Create", "Edit", "Delete"],
                    "Member Management": ["View", "Create", "Edit", "Delete"],
                    "Member Management/Members": ["View", "Create", "Edit", "Delete"],
                    "Member Management/Memberships": ["View", "Create", "Edit", "Delete"],
                    "Staff Management": ["View", "Create", "Edit", "Delete"],
                    "Accounts Management": ["View", "Create", "Edit", "Delete"],
                    "Accounts Management/Account Ledger": ["View", "Create", "Edit", "Delete"],
                    "Diet Management": ["View", "Create", "Edit", "Delete"],
                    "Diet Management/Diet Master": ["View", "Create", "Edit", "Delete"],
                    "Diet Management/Prepare Diet Chart": ["View", "Create", "Edit", "Delete"],
                    "Diet Management/Diet Assignment": ["View", "Create", "Edit", "Delete"],
                    "Diet Management/Diet Reports": ["View", "Create", "Edit", "Delete"],
                    "Settings": ["View", "Create", "Edit", "Delete"]
                }
                user_data = {
                    "username": db_trainer.mobile_number,
                    "role": "Trainer",
                    "name": f"{db_trainer.first_name} {db_trainer.last_name}",
                    "trainer_id": db_trainer.id,
                    "is_first_login": db_trainer.is_first_login
                }
            
            # 3. Search for Member in database
            else:
                db_member = Member.objects.filter(mobile_number=username, password=password, status='Active').first()
                if db_member:
                    permissions = {
                        "Member Dashboard": ["View"]
                    }
                    user_data = {
                        "username": db_member.mobile_number,
                        "role": "Member",
                        "name": f"{db_member.first_name} {db_member.last_name}",
                        "member_id": db_member.id,
                        "is_first_login": db_member.is_first_login
                    }

                # 4. Fall back to static master admin login
                elif username == 'admin' and password == 'Admin@123':
                    permissions = {
                        "Dashboard": ["View"],
                        "Member Management": ["View", "Create", "Edit", "Delete"],
                        "Member Management/Members": ["View", "Create", "Edit", "Delete"],
                        "Member Management/Memberships": ["View", "Create", "Edit", "Delete"],
                        "Staff Management": ["View", "Create", "Edit", "Delete"],
                        "Accounts Management": ["View", "Create", "Edit", "Delete"],
                        "Accounts Management/Account Ledger": ["View", "Create", "Edit", "Delete"],
                        "Diet Management": ["View", "Create", "Edit", "Delete"],
                        "Diet Management/Diet Master": ["View", "Create", "Edit", "Delete"],
                        "Diet Management/Prepare Diet Chart": ["View", "Create", "Edit", "Delete"],
                        "Diet Management/Diet Assignment": ["View", "Create", "Edit", "Delete"],
                        "Diet Management/Diet Reports": ["View", "Create", "Edit", "Delete"]
                    }
                    user_data = {
                        "username": "admin",
                        "role": "Master Admin",
                        "name": "MU-FI Director",
                        "is_first_login": False
                    }

        # 5. Handle successful authentication
        if user_data:
            header = {
                "alg": "HS256",
                "typ": "JWT"
            }
            
            now = int(time.time())
            payload = {
                "token_type": "access",
                "exp": now + 3600,  # 1 hour expiration
                "iat": now,
                "jti": f"mufi_{username}_token_id_{now}",
                "username": user_data["username"],
                "role": user_data["role"],
                "permissions": permissions,
                "is_first_login": user_data.get("is_first_login", False),
                "trainer_id": user_data.get("trainer_id"),
                "member_id": user_data.get("member_id"),
                "gym": "MU-FI Muscle Fitness Studio"
            }

            refresh_payload = {
                "token_type": "refresh",
                "exp": now + 86400,  # 24 hours expiration
                "iat": now,
                "jti": f"mufi_{username}_refresh_id_{now}",
                "username": user_data["username"]
            }

            access_token = f"{base64url_encode(header)}.{base64url_encode(payload)}.mufi_secure_signature"
            refresh_token = f"{base64url_encode(header)}.{base64url_encode(refresh_payload)}.mufi_secure_signature"

            return Response(
                {
                    "access": access_token,
                    "refresh": refresh_token,
                    "user": user_data,
                    "permissions": permissions
                },
                status=status.HTTP_200_OK
            )

        # Authentication failed
        return Response(
            {"error": "Invalid username or password. Check your neon-red credentials."},
            status=status.HTTP_401_UNAUTHORIZED
        )

# CRUD ModelViewSets
class MemberViewSet(viewsets.ModelViewSet):
    """
    CRUD viewset for Members.
    """
    queryset = Member.objects.all().order_by('-created_at')
    serializer_class = MemberSerializer
    authentication_classes = []
    permission_classes = []

class RoleViewSet(viewsets.ModelViewSet):
    """
    CRUD viewset for Roles. Includes related permission nodes.
    """
    queryset = Role.objects.all().order_by('-created_at')
    serializer_class = RoleSerializer
    authentication_classes = []
    permission_classes = []

class UserViewSet(viewsets.ModelViewSet):
    """
    CRUD viewset for User creations (unified staff management).
    """
    queryset = User.objects.all().order_by('-created_at')
    serializer_class = UserSerializer
    authentication_classes = []
    permission_classes = []

    def perform_create(self, serializer):
        role_name = self.request.data.get('role_name') or 'Staff'
        role, _ = Role.objects.get_or_create(role_name=role_name)
        
        mobile = self.request.data.get('mobile_number')
        username = mobile
        password = self.request.data.get('password') or '@login'
        
        user = serializer.save(username=username, password=password, role=role)
        
        if role_name == 'Trainer':
            Trainer.objects.update_or_create(
                mobile_number=mobile,
                defaults={
                    'first_name': user.first_name,
                    'last_name': user.last_name,
                    'email': user.email,
                    'address': user.address or '',
                    'qualification': user.qualification or '',
                    'previous_experience': user.previous_experience or '',
                    'certifications': user.certifications or '',
                    'specializations': user.specializations or '',
                    'employment_type': user.employment_type or 'Full-Time',
                    'aadhar_number': user.aadhar_number,
                    'date_of_birth': user.date_of_birth,
                    'status': user.status,
                    'password': password
                }
            )

    def perform_update(self, serializer):
        role_name = self.request.data.get('role_name')
        
        extra_args = {}
        if role_name:
            role, _ = Role.objects.get_or_create(role_name=role_name)
            extra_args['role'] = role
            
        mobile = self.request.data.get('mobile_number')
        if mobile:
            extra_args['username'] = mobile
            
        user = serializer.save(**extra_args)
        
        r_name = role_name or (user.role.role_name if user.role else 'Staff')
        if r_name == 'Trainer':
            Trainer.objects.update_or_create(
                mobile_number=user.mobile_number,
                defaults={
                    'first_name': user.first_name,
                    'last_name': user.last_name,
                    'email': user.email,
                    'address': user.address or '',
                    'qualification': user.qualification or '',
                    'previous_experience': user.previous_experience or '',
                    'certifications': user.certifications or '',
                    'specializations': user.specializations or '',
                    'employment_type': user.employment_type or 'Full-Time',
                    'aadhar_number': user.aadhar_number,
                    'date_of_birth': user.date_of_birth,
                    'status': user.status
                }
            )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.role and instance.role.role_name == 'Trainer':
            Trainer.objects.filter(mobile_number=instance.mobile_number).delete()
        return super().destroy(request, *args, **kwargs)

class MembershipPackageViewSet(viewsets.ModelViewSet):
    queryset = MembershipPackage.objects.all().order_by('-created_at')
    serializer_class = MembershipPackageSerializer
    authentication_classes = []
    permission_classes = []

class MembershipViewSet(viewsets.ModelViewSet):
    queryset = Membership.objects.all().order_by('-created_at')
    serializer_class = MembershipSerializer
    authentication_classes = []
    permission_classes = []

    def perform_create(self, serializer):
        # Support both predefined packages and custom durations
        package_id = self.request.data.get('package')
        start_date_str = self.request.data.get('start_date')
        
        import datetime
        start_date = datetime.datetime.strptime(start_date_str, "%Y-%m-%d").date()
        
        if package_id:
            package = MembershipPackage.objects.get(id=package_id)
            duration_months = package.duration_months
            price = float(package.price)
        else:
            duration_months = int(self.request.data.get('custom_duration_months') or 1)
            price = float(self.request.data.get('custom_price') or 0.0)
        
        # Calculate calendar end date adding duration months
        month = start_date.month - 1 + duration_months
        year = start_date.year + month // 12
        month = month % 12 + 1
        day = min(start_date.day, [31,
            29 if year % 4 == 0 and (year % 100 != 0 or year % 400 == 0) else 28,
            31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month-1])
        end_date = datetime.date(year, month, day)
        
        # Save Membership with computed end_date
        membership = serializer.save(end_date=end_date)
        
        # Promote member status to Active if Pending, Waiting, or Inactive
        member = membership.member
        if member.status in ['Pending', 'Waiting', 'Inactive']:
            member.status = 'Active'
            member.save()
            
        # Gather admission fees and discount offsets
        admission_fees = float(self.request.data.get('admission_fees') or 0.0)
        discount_amount = float(self.request.data.get('discount_amount') or 0.0)
        
        total_due = price + admission_fees - discount_amount
        if total_due < 0:
            total_due = 0.0
            
        collected_amount = float(self.request.data.get('collected_amount') or 0.0)
        payment_method = self.request.data.get('payment_method') or 'Cash'
        
        amount_paid = min(collected_amount, total_due)
        status = 'Paid' if amount_paid >= total_due else 'Pending'
        
        # Automatically generate the first payment due (Pending/Paid) on start date
        MembershipDue.objects.create(
            membership=membership,
            due_date=start_date,
            amount_due=total_due,
            amount_paid=amount_paid,
            status=status,
            payment_method=payment_method
        )
        
        if amount_paid > 0:
            AccountLedger.objects.create(
                date=start_date,
                recipient_name=f"{membership.member.first_name} {membership.member.last_name}",
                transaction_type='Credit',
                amount=amount_paid,
                payment_handler=self.request.data.get('payment_handler') or 'Admin',
                remarks=f"Membership Package: {membership.package.package_name if membership.package else 'Custom Package'} ({payment_method})"
            )

class MembershipDueViewSet(viewsets.ModelViewSet):
    queryset = MembershipDue.objects.all().order_by('due_date')
    serializer_class = MembershipDueSerializer
    authentication_classes = []
    permission_classes = []

    def perform_update(self, serializer):
        original_due = self.get_object()
        new_amount_paid = float(self.request.data.get('amount_paid') or 0.0)
        diff = new_amount_paid - float(original_due.amount_paid)
        
        due = serializer.save()
        
        if diff > 0:
            import datetime
            AccountLedger.objects.create(
                date=datetime.date.today(),
                recipient_name=f"{due.membership.member.first_name} {due.membership.member.last_name}",
                transaction_type='Credit',
                amount=diff,
                payment_handler=self.request.data.get('payment_handler') or 'Admin',
                remarks=f"Due Payment collected via {due.payment_method or 'Cash'}"
            )

class OfferMasterViewSet(viewsets.ModelViewSet):
    queryset = OfferMaster.objects.all().order_by('-created_at')
    serializer_class = OfferMasterSerializer
    authentication_classes = []
    permission_classes = []

class PromoCodeMasterViewSet(viewsets.ModelViewSet):
    queryset = PromoCodeMaster.objects.all().order_by('-created_at')
    serializer_class = PromoCodeMasterSerializer
    authentication_classes = []
    permission_classes = []

class DietMasterViewSet(viewsets.ModelViewSet):
    queryset = DietMaster.objects.all().order_by('-created_at')
    serializer_class = DietMasterSerializer
    authentication_classes = []
    permission_classes = []

class CommunicationMasterViewSet(viewsets.ModelViewSet):
    queryset = CommunicationMaster.objects.all().order_by('-created_at')
    serializer_class = CommunicationMasterSerializer
    authentication_classes = []
    permission_classes = []

class PaymentGatewaySettingViewSet(viewsets.ModelViewSet):
    queryset = PaymentGatewaySetting.objects.all().order_by('-created_at')
    serializer_class = PaymentGatewaySettingSerializer
    authentication_classes = []
    permission_classes = []

class TrainerViewSet(viewsets.ModelViewSet):
    queryset = Trainer.objects.all().order_by('-created_at')
    serializer_class = TrainerSerializer
    authentication_classes = []
    permission_classes = []

    def get_queryset(self):
        # Auto-create ALL TRAINER if it doesn't exist in database
        if not Trainer.objects.filter(first_name="ALL", last_name="TRAINER").exists():
            Trainer.objects.create(
                first_name="ALL",
                last_name="TRAINER",
                email="all@trainer.com",
                mobile_number="0000000000",
                address="Gym",
                qualification="All",
                status="Active"
            )
        return Trainer.objects.all().order_by('-created_at')

class TrainerScheduleViewSet(viewsets.ModelViewSet):
    queryset = TrainerSchedule.objects.all().order_by('-created_at')
    serializer_class = TrainerScheduleSerializer
    authentication_classes = []
    permission_classes = []

class TrainerAttendanceViewSet(viewsets.ModelViewSet):
    queryset = TrainerAttendance.objects.all().order_by('-date', '-created_at')
    serializer_class = TrainerAttendanceSerializer
    authentication_classes = []
    permission_classes = []

class TrainerLeaveViewSet(viewsets.ModelViewSet):
    queryset = TrainerLeave.objects.all().order_by('-applied_at')
    serializer_class = TrainerLeaveSerializer
    authentication_classes = []
    permission_classes = []

    def perform_create(self, serializer):
        instance = serializer.save()
        if instance.status == 'Approved':
            days = (instance.end_date - instance.start_date).days + 1
            if days > 0:
                trainer = instance.trainer
                trainer.leave_balance = max(0, trainer.leave_balance - days)
                trainer.save()

    def perform_update(self, serializer):
        original_instance = self.get_object()
        new_status = self.request.data.get('status')
        instance = serializer.save()
        if original_instance.status != 'Approved' and new_status == 'Approved':
            days = (instance.end_date - instance.start_date).days + 1
            if days > 0:
                trainer = instance.trainer
                trainer.leave_balance = max(0, trainer.leave_balance - days)
                trainer.save()


class FoodItemViewSet(viewsets.ModelViewSet):
    queryset = FoodItem.objects.all().order_by('-created_at')
    serializer_class = FoodItemSerializer
    authentication_classes = []
    permission_classes = []

class DietAssignmentViewSet(viewsets.ModelViewSet):
    queryset = DietAssignment.objects.all().order_by('-created_at')
    serializer_class = DietAssignmentSerializer
    authentication_classes = []
    permission_classes = []

class MemberQueryViewSet(viewsets.ModelViewSet):
    queryset = MemberQuery.objects.all().order_by('-created_at')
    serializer_class = MemberQuerySerializer
    authentication_classes = []
    permission_classes = []

class MemberAttendanceViewSet(viewsets.ModelViewSet):
    queryset = MemberAttendance.objects.all().order_by('-date', '-check_in')
    serializer_class = MemberAttendanceSerializer
    authentication_classes = []
    permission_classes = []

class ChangePasswordView(APIView):
    """
    Endpoint for updating passwords and resetting the is_first_login flag.
    Supports Trainers, Members, and staff Users.
    """
    authentication_classes = []
    permission_classes = []

    def post(self, request, *args, **kwargs):
        username = request.data.get('username')
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')

        if not username or not old_password or not new_password:
            return Response(
                {"error": "username, old_password, and new_password are all required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Try Trainer first (mobile number as username)
        trainer = Trainer.objects.filter(mobile_number=username, password=old_password, status='Active').first()
        if trainer:
            trainer.password = new_password
            trainer.is_first_login = False
            trainer.save()
            return Response({"success": "Password changed successfully."}, status=status.HTTP_200_OK)

        # Try Member next (mobile number as username)
        member = Member.objects.filter(mobile_number=username, password=old_password, status='Active').first()
        if member:
            member.password = new_password
            member.is_first_login = False
            member.save()
            return Response({"success": "Password changed successfully."}, status=status.HTTP_200_OK)

        # Try staff User
        user = User.objects.filter(username=username, password=old_password, status='Active').first()
        if user:
            user.password = new_password
            user.save()
            return Response({"success": "Password changed successfully."}, status=status.HTTP_200_OK)

        return Response(
            {"error": "User not found or incorrect old password."},
            status=status.HTTP_400_BAD_REQUEST
        )

class AccountLedgerViewSet(viewsets.ModelViewSet):
    queryset = AccountLedger.objects.all().order_by('-created_at')
    serializer_class = AccountLedgerSerializer
    authentication_classes = []
    permission_classes = []

class StaffAttendanceViewSet(viewsets.ModelViewSet):
    queryset = StaffAttendance.objects.all().order_by('-date', '-created_at')
    serializer_class = StaffAttendanceSerializer
    authentication_classes = []
    permission_classes = []

class BiometricSyncLogViewSet(viewsets.ModelViewSet):
    queryset = BiometricSyncLog.objects.all().order_by('-timestamp')
    serializer_class = BiometricSyncLogSerializer
    authentication_classes = []
    permission_classes = []

class AttendanceCorrectionViewSet(viewsets.ModelViewSet):
    queryset = AttendanceCorrection.objects.all().order_by('-created_at')
    serializer_class = AttendanceCorrectionSerializer
    authentication_classes = []
    permission_classes = []

    def perform_update(self, serializer):
        original_correction = self.get_object()
        instance = serializer.save()
        
        # If the correction status changes to Approved, apply changes to original records
        if original_correction.status != 'Approved' and instance.status == 'Approved':
            if instance.attendance_type == 'Member':
                MemberAttendance.objects.update_or_create(
                    member_id=instance.entity_id,
                    date=instance.date,
                    defaults={
                        'check_in': instance.check_in or '09:00:00',
                        'check_out': instance.check_out,
                        'status': 'Present'
                    }
                )
            elif instance.attendance_type == 'Trainer':
                working_hours = None
                if instance.check_in and instance.check_out:
                    h1, m1 = instance.check_in.hour, instance.check_in.minute
                    h2, m2 = instance.check_out.hour, instance.check_out.minute
                    working_hours = round((h2 * 60 + m2 - (h1 * 60 + m1)) / 60.0, 2)
                TrainerAttendance.objects.update_or_create(
                    trainer_id=instance.entity_id,
                    date=instance.date,
                    defaults={
                        'check_in': instance.check_in,
                        'check_out': instance.check_out,
                        'working_hours': working_hours,
                        'status': 'Present'
                    }
                )
            elif instance.attendance_type == 'Staff':
                working_hours = None
                if instance.check_in and instance.check_out:
                    h1, m1 = instance.check_in.hour, instance.check_in.minute
                    h2, m2 = instance.check_out.hour, instance.check_out.minute
                    working_hours = round((h2 * 60 + m2 - (h1 * 60 + m1)) / 60.0, 2)
                StaffAttendance.objects.update_or_create(
                    user_id=instance.entity_id,
                    date=instance.date,
                    defaults={
                        'check_in': instance.check_in,
                        'check_out': instance.check_out,
                        'working_hours': working_hours,
                        'status': 'Present'
                    }
                )



