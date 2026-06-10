from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    LoginView, MemberViewSet, RoleViewSet, UserViewSet, MembershipPackageViewSet, 
    MembershipViewSet, MembershipDueViewSet, OfferMasterViewSet, PromoCodeMasterViewSet, 
    DietMasterViewSet, CommunicationMasterViewSet, PaymentGatewaySettingViewSet,
    TrainerViewSet, TrainerScheduleViewSet, TrainerAttendanceViewSet, TrainerLeaveViewSet,
    FoodItemViewSet, DietAssignmentViewSet, MemberQueryViewSet, MemberAttendanceViewSet, ChangePasswordView,
    AccountLedgerViewSet, StaffAttendanceViewSet, BiometricSyncLogViewSet, AttendanceCorrectionViewSet
)

router = DefaultRouter()
router.register(r'members', MemberViewSet, basename='member')
router.register(r'roles', RoleViewSet, basename='role')
router.register(r'users', UserViewSet, basename='user')
router.register(r'packages', MembershipPackageViewSet, basename='package')
router.register(r'memberships', MembershipViewSet, basename='membership')
router.register(r'dues', MembershipDueViewSet, basename='due')
router.register(r'offers', OfferMasterViewSet, basename='offer')
router.register(r'promocodes', PromoCodeMasterViewSet, basename='promocode')
router.register(r'diets', DietMasterViewSet, basename='diet')
router.register(r'communications', CommunicationMasterViewSet, basename='communication')
router.register(r'gateways', PaymentGatewaySettingViewSet, basename='gateway')
router.register(r'trainers', TrainerViewSet, basename='trainer')
router.register(r'trainer-schedules', TrainerScheduleViewSet, basename='trainer-schedule')
router.register(r'trainer-attendance', TrainerAttendanceViewSet, basename='trainer-attendance')
router.register(r'trainer-leaves', TrainerLeaveViewSet, basename='trainer-leave')
router.register(r'food-items', FoodItemViewSet, basename='food-item')
router.register(r'diet-assignments', DietAssignmentViewSet, basename='diet-assignment')
router.register(r'member-queries', MemberQueryViewSet, basename='member-query')
router.register(r'member-attendance', MemberAttendanceViewSet, basename='member-attendance')
router.register(r'ledger', AccountLedgerViewSet, basename='ledger')
router.register(r'staff-attendance', StaffAttendanceViewSet, basename='staff-attendance')
router.register(r'biometric-sync-logs', BiometricSyncLogViewSet, basename='biometric-sync-log')
router.register(r'attendance-corrections', AttendanceCorrectionViewSet, basename='attendance-correction')

urlpatterns = [
    path('login/', LoginView.as_view(), name='login'),
    path('change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('', include(router.urls)),
]

