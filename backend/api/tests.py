from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

class LoginViewTests(APITestCase):
    def setUp(self):
        self.login_url = reverse('login')

    def test_successful_login(self):
        """
        Ensure valid Master Admin credentials return 200 OK and a JWT token.
        """
        data = {
            "username": "admin",
            "password": "Admin@123"
        }
        response = self.client.post(self.login_url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)
        self.assertIn("user", response.data)
        self.assertEqual(response.data["user"]["username"], "admin")
        self.assertEqual(response.data["user"]["role"], "Master Admin")

    def test_unsuccessful_login(self):
        """
        Ensure invalid credentials return 401 Unauthorized.
        """
        data = {
            "username": "admin",
            "password": "WrongPassword"
        }
        response = self.client.post(self.login_url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertIn("error", response.data)
        self.assertEqual(response.data["error"], "Invalid username or password. Check your neon-red credentials.")

    def test_missing_fields(self):
        """
        Ensure missing fields return 400 Bad Request.
        """
        data = {
            "username": "admin"
        }
        response = self.client.post(self.login_url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("error", response.data)
        self.assertEqual(response.data["error"], "Both username and password are required.")

class RolePermissionsTests(APITestCase):
    def setUp(self):
        self.roles_url = "/api/roles/"

    def test_create_role_with_nested_permissions(self):
        """
        Ensure we can create a Role with a nested matrix of module permissions successfully.
        """
        payload = {
            "role_name": "Test Instructor",
            "description": "Standard instructor clearance level",
            "status": "Active",
            "permissions": [
                {
                    "module_name": "Member Management",
                    "can_view": True,
                    "can_create": True,
                    "can_edit": False,
                    "can_delete": False
                },
                {
                    "module_name": "Dashboard",
                    "can_view": True,
                    "can_create": False,
                    "can_edit": False,
                    "can_delete": False
                }
            ]
        }
        response = self.client.post(self.roles_url, payload, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["role_name"], "Test Instructor")
        self.assertEqual(len(response.data["permissions"]), 2)
        
        # Verify db persistence
        from .models import Role, RolePermission
        role = Role.objects.get(role_name="Test Instructor")
        self.assertEqual(role.permissions.count(), 2)
        
        member_perm = role.permissions.get(module_name="Member Management")
        self.assertTrue(member_perm.can_view)
        self.assertTrue(member_perm.can_create)
        self.assertFalse(member_perm.can_edit)

class MembershipEcosystemTests(APITestCase):
    def setUp(self):
        from .models import Member, MembershipPackage
        self.packages_url = "/api/packages/"
        self.memberships_url = "/api/memberships/"
        self.dues_url = "/api/dues/"

        # Preseed an active athlete Member
        self.member = Member.objects.create(
            first_name="Diana",
            last_name="Prince",
            gender="Female",
            date_of_birth="1990-09-22",
            mobile_number="+1 555 0188",
            email="diana@themyscira.gov",
            address="Louvre Museum, Paris",
            occupation="Curator",
            emergency_contact="Steve Trevor (+1 555 0101)",
            joining_date="2026-03-15",
            status="Active"
        )

        # Preseed a package
        self.package = MembershipPackage.objects.create(
            package_name="Elite Platinum Force",
            description="Unlimited training access",
            duration_months=3,
            price=300.00,
            status="Active"
        )

    def test_create_package(self):
        """
        Ensure we can successfully configure a new Membership Package.
        """
        payload = {
            "package_name": "VIP Gold Suite",
            "description": "Standard luxury trainer package",
            "duration_months": 12,
            "price": 1200.00,
            "status": "Active"
        }
        response = self.client.post(self.packages_url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["package_name"], "VIP Gold Suite")

    def test_assign_membership_and_verify_due(self):
        """
        Ensure assigning a package auto-computes end date and creates a due transaction.
        """
        payload = {
            "member": self.member.id,
            "package": self.package.id,
            "start_date": "2026-06-01",
            "auto_renew": True,
            "status": "Active"
        }
        response = self.client.post(self.memberships_url, payload, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        # End date should be start_date + 3 months = 2026-09-01
        self.assertEqual(response.data["end_date"], "2026-09-01")
        self.assertTrue(response.data["auto_renew"])

        # Verify dynamic serializer read fields
        self.assertEqual(response.data["member_name"], "Diana Prince")
        self.assertEqual(response.data["package_name"], "Elite Platinum Force")

        # Verify automatic creation of initial Pending Due record
        from .models import MembershipDue
        due = MembershipDue.objects.filter(membership_id=response.data["id"]).first()
        self.assertIsNotNone(due)
        self.assertEqual(float(due.amount_due), 300.00)
        self.assertEqual(due.status, "Pending")
        self.assertEqual(due.due_date.strftime("%Y-%m-%d"), "2026-06-01")

    def test_assign_custom_membership_and_verify_due(self):
        """
        Ensure assigning a custom contract (no package) computes end date, incorporates
        admission fees, and applies discount offsets correctly in the initial due record.
        """
        payload = {
            "member": self.member.id,
            "package": None,
            "custom_price": "250.00",
            "custom_duration_months": 4,
            "admission_fees": "25.00",
            "discount_amount": "15.00",
            "start_date": "2026-06-01",
            "auto_renew": False,
            "status": "Active"
        }
        response = self.client.post(self.memberships_url, payload, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        # End date should be start_date + 4 months = 2026-10-01
        self.assertEqual(response.data["end_date"], "2026-10-01")
        self.assertFalse(response.data["auto_renew"])

        # Verify dynamic serializer read fields for custom package
        self.assertEqual(response.data["package_name"], "Custom 4 Months")
        self.assertEqual(float(response.data["price"]), 250.00)

        # Verify automatic creation of initial Pending Due record with net calculated price
        # Price (250.00) + Admission (25.00) - Discount (15.00) = 260.00
        from .models import MembershipDue
        due = MembershipDue.objects.filter(membership_id=response.data["id"]).first()
        self.assertIsNotNone(due)
        self.assertEqual(float(due.amount_due), 260.00)
        self.assertEqual(due.status, "Pending")
        self.assertEqual(due.due_date.strftime("%Y-%m-%d"), "2026-06-01")

class MasterSettingsEcosystemTests(APITestCase):
    def setUp(self):
        self.offers_url = "/api/offers/"
        self.promocodes_url = "/api/promocodes/"
        self.diets_url = "/api/diets/"
        self.communications_url = "/api/communications/"
        self.gateways_url = "/api/gateways/"

    def test_offer_crud(self):
        """Ensure we can create, read, and delete offers."""
        payload = {
            "offer_name": "Summer Shred 15%",
            "discount_percentage": "15.00",
            "start_date": "2026-06-01",
            "end_date": "2026-08-31",
            "status": "Active"
        }
        response = self.client.post(self.offers_url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["offer_name"], "Summer Shred 15%")

        # Read
        response = self.client.get(self.offers_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(len(response.data) >= 1)

    def test_promocode_crud(self):
        """Ensure we can create, read, and edit promo codes."""
        payload = {
            "code": "FITFORTY",
            "discount_amount": "40.00",
            "expiration_date": "2026-12-31",
            "status": "Active"
        }
        response = self.client.post(self.promocodes_url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["code"], "FITFORTY")

        # Edit
        promo_id = response.data["id"]
        edit_payload = {
            "code": "FITFORTY",
            "discount_amount": "45.00",
            "expiration_date": "2026-12-31",
            "status": "Inactive"
        }
        response = self.client.put(f"{self.promocodes_url}{promo_id}/", edit_payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["status"], "Inactive")
        self.assertEqual(float(response.data["discount_amount"]), 45.00)

    def test_diet_crud(self):
        """Ensure we can create, read, and delete diets."""
        payload = {
            "plan_name": "Keto Extreme Cut",
            "description": "High fat, extremely low carb preset plan",
            "calories_target": 1800,
            "protein_grams": 140,
            "carbs_grams": 20,
            "fats_grams": 130,
            "status": "Active"
        }
        response = self.client.post(self.diets_url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["plan_name"], "Keto Extreme Cut")

        # Get List
        response = self.client.get(self.diets_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(len(response.data) >= 1)

    def test_communication_template_crud(self):
        """Ensure we can create templates and verify structure."""
        payload = {
            "template_name": "Expiry Alert Custom",
            "channel": "Email",
            "subject": "Your membership expires soon!",
            "body_template": "Hello {athlete_name}, your plan expires on {expiry_date}.",
            "status": "Active"
        }
        response = self.client.post(self.communications_url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["template_name"], "Expiry Alert Custom")

    def test_payment_gateway_settings(self):
        """Ensure payment gateway keys can be saved and updated successfully."""
        payload = {
            "gateway_name": "Stripe",
            "client_id_key": "pk_test_12345",
            "secret_key": "sk_test_67890",
            "webhook_secret": "whsec_abcde",
            "sandbox_mode": True,
            "status": "Active"
        }
        response = self.client.post(self.gateways_url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["gateway_name"], "Stripe")
        self.assertTrue(response.data["sandbox_mode"])

        # Update Sandbox Mode to False
        gateway_id = response.data["id"]
        update_payload = {
            "gateway_name": "Stripe",
            "client_id_key": "pk_live_12345",
            "secret_key": "sk_live_67890",
            "webhook_secret": "whsec_xyz",
            "sandbox_mode": False,
            "status": "Active"
        }
        response = self.client.put(f"{self.gateways_url}{gateway_id}/", update_payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(response.data["sandbox_mode"])

class StaffManagementTests(APITestCase):
    def setUp(self):
        self.users_url = "/api/users/"
        self.login_url = reverse('login')

    def test_create_trainer_staff_provisions_trainer_profile(self):
        """
        Creating a staff user with role 'Trainer' must create a corresponding Trainer record
        and set default credentials (username = mobile_number, password = @login).
        """
        payload = {
            "first_name": "Geralt",
            "last_name": "of Rivia",
            "email": "geralt@kaermorhen.com",
            "mobile_number": "9876543219",
            "role_name": "Trainer",
            "address": "Kaer Morhen",
            "qualification": "Witcher Academy",
            "previous_experience": "Monster hunting",
            "certifications": "School of the Wolf",
            "specializations": "Swordplay",
            "employment_type": "Full-Time",
            "aadhar_number": "123456789012",
            "date_of_birth": "1990-01-01",
            "status": "Active"
        }
        response = self.client.post(self.users_url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["username"], "9876543219")
        self.assertEqual(response.data["password"], "@login")

        # Verify User exists in database
        from .models import User, Trainer
        user = User.objects.filter(username="9876543219").first()
        self.assertIsNotNone(user)
        self.assertEqual(user.aadhar_number, "123456789012")
        self.assertEqual(user.date_of_birth.strftime("%Y-%m-%d"), "1990-01-01")

        # Verify corresponding Trainer exists in Trainer database with same fields
        trainer = Trainer.objects.filter(mobile_number="9876543219").first()
        self.assertIsNotNone(trainer)
        self.assertEqual(trainer.first_name, "Geralt")
        self.assertEqual(trainer.last_name, "of Rivia")
        self.assertEqual(trainer.qualification, "Witcher Academy")
        self.assertEqual(trainer.specializations, "Swordplay")
        self.assertEqual(trainer.aadhar_number, "123456789012")
        self.assertEqual(trainer.date_of_birth.strftime("%Y-%m-%d"), "1990-01-01")

    def test_create_receptionist_staff_does_not_provision_trainer(self):
        """
        Creating a receptionist staff user must not create a Trainer profile.
        """
        payload = {
            "first_name": "Yennefer",
            "last_name": "of Vengerberg",
            "email": "yen@vengerberg.com",
            "mobile_number": "9876543218",
            "role_name": "Receptionist",
            "address": "Vengerberg",
            "status": "Active"
        }
        response = self.client.post(self.users_url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        from .models import User, Trainer
        self.assertTrue(User.objects.filter(username="9876543218").exists())
        self.assertFalse(Trainer.objects.filter(mobile_number="9876543218").exists())

    def test_update_trainer_staff_syncs_trainer_profile(self):
        """
        Updating staff details for a trainer must sync the changes to the Trainer record.
        """
        # Create trainer first
        payload = {
            "first_name": "Geralt",
            "last_name": "of Rivia",
            "email": "geralt@kaermorhen.com",
            "mobile_number": "9876543219",
            "role_name": "Trainer",
            "address": "Kaer Morhen",
            "qualification": "Witcher Academy",
            "status": "Active"
        }
        response = self.client.post(self.users_url, payload, format='json')
        user_id = response.data["id"]

        # Update
        update_payload = {
            "first_name": "Geralt",
            "last_name": "Rivia Updated",
            "email": "geralt@kaermorhen.com",
            "mobile_number": "9876543219",
            "role_name": "Trainer",
            "address": "Kaer Morhen Castle",
            "qualification": "Grandmaster",
            "status": "Active"
        }
        response = self.client.put(f"{self.users_url}{user_id}/", update_payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        from .models import Trainer
        trainer = Trainer.objects.filter(mobile_number="9876543219").first()
        self.assertIsNotNone(trainer)
        self.assertEqual(trainer.last_name, "Rivia Updated")
        self.assertEqual(trainer.address, "Kaer Morhen Castle")
        self.assertEqual(trainer.qualification, "Grandmaster")

    def test_delete_trainer_staff_deletes_trainer_profile(self):
        """
        Deleting a trainer staff member deletes their Trainer profile.
        """
        payload = {
            "first_name": "Geralt",
            "last_name": "of Rivia",
            "email": "geralt@kaermorhen.com",
            "mobile_number": "9876543219",
            "role_name": "Trainer",
            "status": "Active"
        }
        response = self.client.post(self.users_url, payload, format='json')
        user_id = response.data["id"]

        from .models import User, Trainer
        self.assertTrue(User.objects.filter(id=user_id).exists())
        self.assertTrue(Trainer.objects.filter(mobile_number="9876543219").exists())

        # Delete
        response = self.client.delete(f"{self.users_url}{user_id}/")
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

        self.assertFalse(User.objects.filter(id=user_id).exists())
        self.assertFalse(Trainer.objects.filter(mobile_number="9876543219").exists())

    def test_login_as_staff_grants_full_permissions(self):
        """
        Logging in as a staff user (e.g. receptionist or trainer) must return JWT with all module/submenu permissions.
        """
        # Create a receptionist staff user in DB
        payload = {
            "first_name": "Yennefer",
            "last_name": "of Vengerberg",
            "email": "yen@vengerberg.com",
            "mobile_number": "9876543218",
            "role_name": "Receptionist",
            "status": "Active"
        }
        self.client.post(self.users_url, payload, format='json')

        # Login
        login_payload = {
            "username": "9876543218",
            "password": "@login"
        }
        response = self.client.post(self.login_url, login_payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("permissions", response.data)
        self.assertIn("Dashboard", response.data["permissions"])
        self.assertIn("Staff Management", response.data["permissions"])

class AccountsLedgerTests(APITestCase):
    def setUp(self):
        from .models import Member, MembershipPackage
        self.ledger_url = "/api/ledger/"
        self.memberships_url = "/api/memberships/"
        self.dues_url = "/api/dues/"
        
        # Preseed member and package for testing auto-credits
        self.member = Member.objects.create(
            first_name="Arthur",
            last_name="Pendragon",
            gender="Male",
            date_of_birth="1995-05-15",
            mobile_number="9876543220",
            email="arthur@camelot.org",
            address="Camelot Castle",
            emergency_contact="Merlin (9876543221)",
            joining_date="2026-06-01",
            status="Active"
        )
        self.package = MembershipPackage.objects.create(
            package_name="Excalibur VIP",
            description="Legendary tier package",
            duration_months=6,
            price=600.00,
            status="Active"
        )

    def test_manual_expenditure_debit_records_correctly(self):
        """
        Manually adding an expenditure must log a Debit in the AccountLedger
        with correct opening and closing balance arithmetic.
        """
        payload = {
            "date": "2026-06-01",
            "recipient_name": "Round Table Construction",
            "transaction_type": "Debit",
            "amount": "250.00",
            "payment_handler": "Merlin",
            "remarks": "Repairing round table legs"
        }
        response = self.client.post(self.ledger_url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["invoice_number"], "MUFI-TXN-00001")
        self.assertEqual(float(response.data["opening_balance"]), 0.00)
        self.assertEqual(float(response.data["closing_balance"]), -250.00)

        # Add a second debit to test sequence
        payload2 = {
            "date": "2026-06-02",
            "recipient_name": "Camelot Shield Cleaners",
            "transaction_type": "Debit",
            "amount": "100.00",
            "payment_handler": "Merlin",
            "remarks": "Polishing armor"
        }
        response2 = self.client.post(self.ledger_url, payload2, format='json')
        self.assertEqual(response2.status_code, status.HTTP_201_CREATED)
        self.assertEqual(float(response2.data["opening_balance"]), -250.00)
        self.assertEqual(float(response2.data["closing_balance"]), -350.00)

    def test_membership_creation_with_payment_auto_logs_credit(self):
        """
        Registering a membership with paid collected amount must automatically log a credit in AccountLedger.
        """
        payload = {
            "member": self.member.id,
            "package": self.package.id,
            "start_date": "2026-06-01",
            "collected_amount": "600.00",
            "payment_method": "Cash",
            "status": "Active"
        }
        response = self.client.post(self.memberships_url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        # Verify credit transaction exists in ledger
        from .models import AccountLedger
        txn = AccountLedger.objects.filter(recipient_name="Arthur Pendragon").first()
        self.assertIsNotNone(txn)
        self.assertEqual(txn.transaction_type, "Credit")
        self.assertEqual(float(txn.amount), 600.00)
        self.assertEqual(float(txn.opening_balance), 0.00)
        self.assertEqual(float(txn.closing_balance), 600.00)

    def test_membership_due_update_payment_auto_logs_credit(self):
        """
        Updating a pending due to paid should auto-record the collected payment in the ledger.
        """
        # Create membership with 0 paid collected_amount first (pending status)
        payload = {
            "member": self.member.id,
            "package": self.package.id,
            "start_date": "2026-06-01",
            "collected_amount": "0.00",
            "payment_method": "Cash",
            "status": "Active"
        }
        self.client.post(self.memberships_url, payload, format='json')
        
        # Check that no credit is in ledger yet
        from .models import AccountLedger, MembershipDue
        self.assertEqual(AccountLedger.objects.count(), 0)

        # Get the due object
        due = MembershipDue.objects.first()
        self.assertIsNotNone(due)
        self.assertEqual(float(due.amount_paid), 0.00)

        # Update the due to paid (collecting 600.00)
        due_payload = {
            "membership": due.membership.id,
            "due_date": due.due_date.strftime("%Y-%m-%d"),
            "amount_due": str(due.amount_due),
            "amount_paid": "600.00",
            "status": "Paid",
            "payment_method": "Gpay"
        }
        response = self.client.put(f"{self.dues_url}{due.id}/", due_payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        # Check ledger transaction exists for diff amount (600.00)
        txn = AccountLedger.objects.filter(recipient_name="Arthur Pendragon").first()
        self.assertIsNotNone(txn)
        self.assertEqual(txn.transaction_type, "Credit")
        self.assertEqual(float(txn.amount), 600.00)
        self.assertEqual(float(txn.opening_balance), 0.00)
        self.assertEqual(float(txn.closing_balance), 600.00)


