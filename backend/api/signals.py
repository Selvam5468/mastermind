from django.db.models.signals import post_save
from django.dispatch import receiver
import threading
import logging
from .models import Member, Trainer, User
from .biometric_service import sync_single_user

logger = logging.getLogger(__name__)

def run_sync_in_thread(emp_no, name):
    try:
        success = sync_single_user(emp_no, name)
        if success:
            logger.info(f"Successfully synced user {emp_no} to biometric device.")
        else:
            logger.warning(f"Failed to sync user {emp_no} to biometric device.")
    except Exception as e:
        logger.error(f"Error in background sync for user {emp_no}: {str(e)}")

@receiver(post_save, sender=Member)
def member_post_save(sender, instance, created, **kwargs):
    if instance.status == 'Active' and instance.biometric_id:
        name = f"{instance.first_name} {instance.last_name}"[:32]
        # Run in a background thread to avoid blocking the save/response
        threading.Thread(target=run_sync_in_thread, args=(instance.biometric_id, name), daemon=True).start()

@receiver(post_save, sender=Trainer)
def trainer_post_save(sender, instance, created, **kwargs):
    if instance.status == 'Active' and instance.biometric_id:
        if instance.first_name == 'ALL' and instance.last_name == 'TRAINER':
            return
        name = f"{instance.first_name} {instance.last_name}"[:32]
        threading.Thread(target=run_sync_in_thread, args=(instance.biometric_id, name), daemon=True).start()

@receiver(post_save, sender=User)
def staff_post_save(sender, instance, created, **kwargs):
    if instance.status == 'Active' and instance.biometric_id:
        # Avoid syncing duplicate TRN prefix if they are also a trainer
        if not Trainer.objects.filter(mobile_number=instance.mobile_number).exists():
            name = f"{instance.first_name} {instance.last_name}"[:32]
            threading.Thread(target=run_sync_in_thread, args=(instance.biometric_id, name), daemon=True).start()
