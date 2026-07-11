import httpx
from django.core.management.base import BaseCommand
from django.utils import timezone

# Import the biometric punch processor from your app
from api.biometric_service import process_biometric_punch

class Command(BaseCommand):
    help = "Listens to the Hikvision biometric device safely using initialized sessions"

    def handle(self, *args, **options):
        DEVICE_IP = "192.168.2.213"
        DEVICE_PORT = "80"
        USERNAME = "admin"
        PASSWORD = "Musele@2026" 

        url = f"http://{DEVICE_IP}:{DEVICE_PORT}/ISAPI/Event/notification/alertStream"

        self.stdout.write(self.style.SUCCESS(f"Connecting to biometric device stream at {DEVICE_IP}..."))

        # Initialize the Digest Auth Client
        auth = httpx.DigestAuth(USERNAME, PASSWORD)

        try:
            # Open a persistent connection stream
            with httpx.stream("GET", url, auth=auth, timeout=None) as response:
                
                # Check if the machine accepted our handshake
                if response.status_code == 200:
                    self.stdout.write(self.style.SUCCESS("🎯 Authenticated Successfully! Watching gym check-ins..."))
                    
                    # Read the live XML stream data line by line
                    for line in response.iter_lines():
                        if line:
                            # Look for the member/employee identifier tag (JSON format)
                            if '"employeeNoString"' in line:
                                try:
                                    parts = line.split(':')
                                    if len(parts) >= 2:
                                        # Clean up the string (remove spaces, quotes, and commas)
                                        employee_id = parts[1].strip().strip('",')
                                        
                                        # Only proceed if the ID is not empty
                                        if employee_id:
                                            self.stdout.write(self.style.SUCCESS(f"▶ Syncing Attendance! User ID: {employee_id}"))
                                            
                                            # ---------------------------------------------------
                                            # DATABASE LOGIC:
                                            # ---------------------------------------------------
                                            current_time = timezone.localtime().isoformat()
                                            
                                            # Call the processing function
                                            success, msg = process_biometric_punch(employee_id, current_time)
                                            
                                            if success:
                                                self.stdout.write(self.style.SUCCESS(f"✓ {msg}"))
                                            else:
                                                self.stdout.write(self.style.WARNING(f"⚠ {msg}"))
                                            # ---------------------------------------------------
                                except Exception as e:
                                    self.stdout.write(self.style.ERROR(f"Error parsing employeeNoString: {e}"))
                
                elif response.status_code == 401:
                    self.stdout.write(self.style.ERROR("❌ ERROR: 401 Unauthorized. The device rejected the authentication handshake."))
                else:
                    self.stdout.write(self.style.ERROR(f"❌ Connection failed with Status: {response.status_code}"))
                    
        except httpx.RequestError as exc:
            self.stdout.write(self.style.ERROR(f"❌ Network error: {exc}"))
