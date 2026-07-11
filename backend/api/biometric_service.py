import logging
import requests
from requests.auth import HTTPDigestAuth
from django.conf import settings
from .models import Member, Trainer, User, MemberAttendance, TrainerAttendance, StaffAttendance

logger = logging.getLogger(__name__)

def get_device_config():
    """
    Load biometric device configuration from Django settings.
    """
    ip = getattr(settings, 'BIOMETRIC_DEVICE_IP', '192.168.2.213')
    port = getattr(settings, 'BIOMETRIC_DEVICE_PORT', 80)
    username = getattr(settings, 'BIOMETRIC_DEVICE_USERNAME', 'admin')
    password = getattr(settings, 'BIOMETRIC_DEVICE_PASSWORD', 'Musele@2026')
    
    if isinstance(ip, str):
        ip = ip.strip()
    
    # Strictly cast to string to fix Django lazy evaluation bugs in requests hashing
    username = str(username).strip()
    password = str(password).strip()
        
    return ip, port, username, password

def check_device_connectivity():
    """
    Validates if the Django server can communicate with the biometric machine
    using the correct credentials and handling the challenge response.
    """
    # 1. Get your verified configurations
    ip, port, username, password = get_device_config()
    
    # Force raw string evaluation for the password containing special characters
    raw_password = str(password) 
    
    # We use a lightweight system endpoint to test the connection quickly
    url = f"http://{ip}:{port}/ISAPI/System/deviceInfo"
    
    try:
        # Create a fresh session context for the ping check
        session = requests.Session()
        session.auth = HTTPDigestAuth(username, raw_password)
        
        response = session.get(url, timeout=4)
        
        if response.status_code == 200:
            return True, "Success"
        elif response.status_code == 401:
            return False, "Authentication failed: Invalid admin credentials."
        else:
            return False, f"Device responded with status code: {response.status_code}"
            
    except requests.exceptions.RequestException as e:
        return False, f"Network connection failed: {str(e)}"

def sync_all_users():
    """
    Synchronizes active Members, Trainers, and Staff Users to the biometric device.
    """
    ip, port, username, password = get_device_config()
    
    # Check connectivity first
    conn_ok, conn_msg = check_device_connectivity()
    if not conn_ok:
        raise Exception(f"Biometric device offline/unreachable: {conn_msg}")
        
    users_to_sync = []
    
    # Active members
    for m in Member.objects.filter(status='Active'):
        if not m.biometric_id:
            m.save() # auto-generates if missing
            
        # Calculate expiry date from active membership
        latest_membership = m.memberships.filter(status='Active').order_by('-end_date').first()
        if latest_membership and latest_membership.end_date:
            end_time = f"{latest_membership.end_date}T23:59:59"
        else:
            # If no active membership, expire them immediately (yesterday)
            from django.utils import timezone
            from datetime import timedelta
            yesterday = (timezone.now() - timedelta(days=1)).strftime('%Y-%m-%d')
            end_time = f"{yesterday}T23:59:59"
            
        users_to_sync.append({
            'employeeNo': m.biometric_id,
            'name': f"{m.first_name} {m.last_name}"[:32],
            'end_time': end_time
        })
        
    # Active trainers
    for t in Trainer.objects.filter(status='Active'):
        # Exclude the virtual 'ALL TRAINER' record
        if t.first_name == 'ALL' and t.last_name == 'TRAINER':
            continue
        if not t.biometric_id:
            t.save()
        users_to_sync.append({
            'employeeNo': t.biometric_id,
            'name': f"{t.first_name} {t.last_name}"[:32],
            'end_time': "2035-12-31T23:59:59"
        })
        
    # Active staff users
    for u in User.objects.filter(status='Active'):
        # Check if username is already added as a trainer's code to avoid double registration
        trainer_exists = Trainer.objects.filter(mobile_number=u.mobile_number).exists()
        if trainer_exists:
            # They will sync under TRN prefix
            continue
        if not u.biometric_id:
            u.save()
        users_to_sync.append({
            'employeeNo': u.biometric_id,
            'name': f"{u.first_name} {u.last_name}"[:32],
            'end_time': "2035-12-31T23:59:59"
        })
        
    synced_count = 0
    for user_data in users_to_sync:
        emp_no = user_data['employeeNo']
        name = user_data['name']
        end_time = user_data['end_time']
        
        # Pass username and password directly instead of a shared session
        if sync_single_user(emp_no, name, end_time, ip, port, username, password):
            synced_count += 1
            
    return synced_count

def sync_single_user(emp_no, name, end_time, ip, port, username, password):
    """
    Synchronizes an individual user using an isolated authentication session 
    to prevent mid-loop 401 desynchronization errors.
    """
    base_url = f"http://{ip}:{port}/ISAPI/AccessControl/UserInfo"
    
    # Create an isolated session specifically for THIS user iteration
    session = requests.Session()
    session.auth = HTTPDigestAuth(username, str(password))
    
    # Search payload using the correct case-sensitive parameter
    search_url = f"{base_url}/Search?format=json"
    search_payload = {
        "UserInfoSearchCond": {
            "searchID": f"sync_{emp_no}",
            "searchResultPosition": 0,
            "maxResults": 1,
            "employeeNoList": [{"employeeNo": str(emp_no)}]
        }
    }
    
    try:
        search_res = session.post(search_url, json=search_payload, timeout=5)
        
        user_exists = False
        if search_res.status_code == 200:
            res_data = search_res.json()
            num_matches = res_data.get("UserInfoSearchRes", {}).get("numOfMatches", 0)
            if num_matches > 0:
                user_exists = True

        # Assign correct endpoint based on existence check
        if user_exists:
            action_url = f"{base_url}/Modify?format=json"
            action_method = session.put
            action_name = "Modify"
        else:
            action_url = f"{base_url}/SetUp?format=json"
            action_method = session.post
            action_name = "SetUp"

        user_payload = {
            "UserInfo": {
                "employeeNo": str(emp_no),
                "name": str(name),
                "userType": "normal",
                "Valid": {
                    "enable": True,
                    "beginTime": "2026-01-01T00:00:00",
                    "endTime": str(end_time)
                }
            }
        }

        final_res = action_method(action_url, json=user_payload, timeout=5)
        
        if final_res.status_code == 200:
            print(f"✅ Successfully synced [{action_name}] User {emp_no} ({name})")
            return True
        else:
            print(f"❌ Hikvision rejected User {emp_no}. Code: {final_res.status_code}, Msg: {final_res.text}")
            return False

    except Exception as e:
        print(f"⚠️ Exception hit for User {emp_no}: {str(e)}")
        return False
def process_biometric_punch(employee_no, time_str):
    """
    Process a single biometric punch event and log it in the appropriate table.
    """
    from datetime import datetime
    import logging
    logger = logging.getLogger(__name__)

    logger.info(f"Processing biometric punch: employeeNo={employee_no}, time={time_str}")

    if not employee_no or not time_str:
        return False, "Invalid employeeNo or time"

    try:
        # Parse time string: e.g., 2026-06-13T10:15:30+05:30 or 2026-06-13T10:15:30
        if 'T' in time_str:
            dt = datetime.fromisoformat(time_str)
        else:
            dt = datetime.strptime(time_str, "%Y-%m-%d %H:%M:%S")
        date_val = dt.date()
        time_val = dt.time()
    except Exception as parse_err:
        logger.error(f"Error parsing time {time_str}: {str(parse_err)}")
        # Fallback to current local date and time
        dt = datetime.now()
        date_val = dt.date()
        time_val = dt.time()

    # Helper for fuzzy matching
    def fuzzy_match(model_class, emp_no):
        obj = model_class.objects.filter(biometric_id=emp_no).first()
        if obj: return obj
        
        if str(emp_no).isdigit():
            emp_int = int(emp_no)
            for item in model_class.objects.all():
                if item.id == emp_int: return item
                if item.biometric_id and item.biometric_id.isdigit():
                    if int(item.biometric_id) % 10000 == emp_int:
                        return item
        return None

    # 1. Check Member
    member = fuzzy_match(Member, employee_no)
    if member:
        if getattr(member, 'status', 'Active') != 'Active':
            return False, f"Punch blocked: Member {member.first_name} is Inactive."
        try:
            attendance, created = MemberAttendance.objects.get_or_create(
                member=member,
                date=date_val,
                defaults={
                    'check_in': time_val,
                    'status': 'Present',
                    'biometric_log': f'Biometric scan at {time_val}'
                }
            )
            if not created:
                # Update check_out if it's currently null
                if not attendance.check_out:
                    if time_val > attendance.check_in:
                        from datetime import datetime
                        dummy = datetime.today()
                        t1 = datetime.combine(dummy, attendance.check_in)
                        t2 = datetime.combine(dummy, time_val)
                        if (t2 - t1).total_seconds() >= 1800:
                            attendance.check_out = time_val
                            attendance.biometric_log = (attendance.biometric_log or "") + f" | Out at {time_val}"
                            attendance.save()
                            return True, f"Updated check-out for Member {member.first_name} {member.last_name}"
                        return False, "Punch ignored (less than 30 mins since check-in)"
                    return False, "Duplicate check-in punch ignored"
                return False, "Member already checked in and checked out today"
            return True, f"Registered check-in for Member {member.first_name} {member.last_name}"
        except Exception as e:
            logger.error(f"Error processing Member attendance for {employee_no}: {str(e)}")
            return False, str(e)

    # 2. Check Trainer
    trainer = fuzzy_match(Trainer, employee_no)
    if trainer:
        if getattr(trainer, 'status', 'Active') != 'Active':
            return False, f"Punch blocked: Trainer {trainer.first_name} is Inactive."
        try:
            attendance, created = TrainerAttendance.objects.get_or_create(
                trainer=trainer,
                date=date_val,
                defaults={
                    'check_in': time_val,
                    'status': 'Present',
                    'biometric_log': f'Biometric scan at {time_val}'
                }
            )
            if not created:
                if not attendance.check_out:
                    if time_val > attendance.check_in:
                        from datetime import datetime
                        dummy = datetime.today()
                        t1 = datetime.combine(dummy, attendance.check_in)
                        t2 = datetime.combine(dummy, time_val)
                        if (t2 - t1).total_seconds() >= 1800:
                            attendance.check_out = time_val
                            # Calculate working hours
                            h1, m1 = attendance.check_in.hour, attendance.check_in.minute
                            h2, m2 = time_val.hour, time_val.minute
                            working_hours = round((h2 * 60 + m2 - (h1 * 60 + m1)) / 60.0, 2)
                            attendance.working_hours = working_hours
                            attendance.biometric_log = (attendance.biometric_log or "") + f" | Out at {time_val}"
                            attendance.save()
                            return True, f"Updated check-out for Trainer {trainer.first_name} {trainer.last_name}"
                        return False, "Punch ignored (less than 30 mins since check-in)"
                    return False, "Duplicate check-in punch ignored"
                return False, "Trainer already checked in and checked out today"
            return True, f"Registered check-in for Trainer {trainer.first_name} {trainer.last_name}"
        except Exception as e:
            logger.error(f"Error processing Trainer attendance for {employee_no}: {str(e)}")
            return False, str(e)

    # 3. Check Staff
    user = fuzzy_match(User, employee_no)
    if user:
        if getattr(user, 'status', 'Active') != 'Active':
            return False, f"Punch blocked: Staff {user.first_name} is Inactive."
        try:
            attendance, created = StaffAttendance.objects.get_or_create(
                user=user,
                date=date_val,
                defaults={
                    'check_in': time_val,
                    'status': 'Present',
                    'biometric_log': f'Biometric scan at {time_val}'
                }
            )
            if not created:
                if not attendance.check_out:
                    if time_val > attendance.check_in:
                        from datetime import datetime
                        dummy = datetime.today()
                        t1 = datetime.combine(dummy, attendance.check_in)
                        t2 = datetime.combine(dummy, time_val)
                        if (t2 - t1).total_seconds() >= 1800:
                            attendance.check_out = time_val
                            # Calculate working hours
                            h1, m1 = attendance.check_in.hour, attendance.check_in.minute
                            h2, m2 = time_val.hour, time_val.minute
                            working_hours = round((h2 * 60 + m2 - (h1 * 60 + m1)) / 60.0, 2)
                            attendance.working_hours = working_hours
                            attendance.biometric_log = (attendance.biometric_log or "") + f" | Out at {time_val}"
                            attendance.save()
                            return True, f"Updated check-out for Staff {user.first_name} {user.last_name}"
                        return False, "Punch ignored (less than 30 mins since check-in)"
                    return False, "Duplicate check-in punch ignored"
                return False, "Staff User already checked in and checked out today"
            return True, f"Registered check-in for Staff {user.first_name} {user.last_name}"
        except Exception as e:
            logger.error(f"Error processing Staff attendance for {employee_no}: {str(e)}")
            return False, str(e)

    return False, f"Unrecognized biometric_id: {employee_no} (no matching Member, Trainer, or Staff found)"

"""
# [DISABLED FOR NOW] 
# The offline log fetching (Method B) is currently deactivated.
# We are strictly relying on the live biometric_listener.py for attendance.
# Uncomment this block in the future if you need to manually recover offline logs.

def sync_attendance_logs():
    \"\"\"
    Queries the biometric device for today's event logs, processes them,
    and logs attendance records in the Django database.
    \"\"\"
    ip, port, username, password = get_device_config()
    auth = HTTPDigestAuth(username, password)
    url = f"http://{ip}:{port}/ISAPI/AccessControl/AcsEvent?format=json"

    # Define search time range
    from datetime import datetime, timedelta
    now = datetime.now()
    # Search today's events (including yesterday to handle offset gaps safely)
    # CRITICAL: We MUST use +08:00 here because the device's timeZone is permanently set to CST-8:00:00.
    # If we use +05:30, the device's ISAPI firmware silently returns 0 matches for AcsEvent searches!
    start_time = (now - timedelta(days=1)).strftime("%Y-%m-%dT00:00:00+08:00")
    end_time = now.strftime("%Y-%m-%dT23:59:59+08:00")

    import time
    search_id = str(int(time.time()))
    payload = {
        "AcsEventCond": {
            "searchID": search_id,
            "searchResultPosition": 0,
            "maxResults": 50,
            "major": 5,
            "minor": 38,
            "startTime": start_time,
            "endTime": end_time
        }
    }

    try:
        # Create an isolated session
        session = requests.Session()
        session.auth = HTTPDigestAuth(username, password)
        
        # 🚨 HIKVISION FIRMWARE BUG FIX 🚨
        # The machine refuses to send the "puzzle" (WWW-Authenticate) on the POST AcsEvent endpoint.
        # We must "prime" the session by doing a basic GET request to a safe endpoint first.
        # This forces the machine to give us the puzzle, which our session solves and remembers!
        dummy_url = f"http://{ip}:{port}/ISAPI/System/deviceInfo"
        session.get(dummy_url, timeout=5)  # Session is now fully authenticated!
        
        # NOW we can safely send the AcsEvent request with the authenticated session!
        url = f"http://{ip}:{port}/ISAPI/AccessControl/AcsEvent?format=json"
        response = session.post(url, json=payload, timeout=10)
            
        if response.status_code != 200:
            logger.error(f"Hikvision AcsEvent search returned code {response.status_code}: {response.text}")
            return 0

        res_data = response.json()
        search_ret = res_data.get("AcsEventSearchResult", {})
        num_matches = search_ret.get("numOfMatches", 0)
        if num_matches == 0:
            logger.info("No biometric access events found on device for today.")
            return 0

        info_list = search_ret.get("InfoList", [])
        synced_count = 0

        # Sort logs chronologically so check-ins are processed before check-outs
        info_list = sorted(info_list, key=lambda x: x.get('time', ''))

        for item in info_list:
            employee_no = item.get('employeeNoString') or item.get('employeeNo')
            time_str = item.get('time')
            
            if not employee_no:
                event_details = item.get('eventDetails', {})
                employee_no = event_details.get('employeeNoString') or event_details.get('employeeNo')

            if employee_no and time_str:
                success, msg = process_biometric_punch(employee_no, time_str)
                if success:
                    logger.info(f"Biometric Sync Success: {msg}")
                    synced_count += 1
                else:
                    logger.info(f"Biometric Sync Ignored: {msg}")
            else:
                logger.warning(f"Biometric Sync: Missing employeeNo or time in payload: {item}")

        return synced_count
    except Exception as e:
        logger.error(f"Error communicating with biometric device: {e}")
        return 0

def start_continuous_sync(interval_seconds=5):
    \"\"\"
    Runs an infinite loop on a background thread, continuously syncing
    attendance logs from the biometric device.
    \"\"\"
    import time
    
    logger.info(f"Starting continuous biometric sync thread (interval: {interval_seconds}s)")
    
    while True:
        try:
            sync_attendance_logs()
        except Exception as e:
            logger.error(f"Continuous sync error: {e}")
        
        # Sleep until the next interval
        time.sleep(interval_seconds)
"""
