import os
import django
from datetime import date

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "mufi_backend.settings")
django.setup()

from api.models import MemberAttendance, TrainerAttendance, StaffAttendance

today = date.today()

print(f"\n--- Checking database for punches on {today} ---\n")

mem_punches = MemberAttendance.objects.filter(date=today)
print(f"Member Punches Today ({mem_punches.count()} total):")
for p in mem_punches.order_by('-check_in')[:5]:
    print(f"  - {p.member.first_name} {p.member.last_name} | ID: {p.member.biometric_id} | In: {p.check_in} | Out: {p.check_out} | Log: {p.biometric_log}")

print(f"\nTrainer Punches Today ({TrainerAttendance.objects.filter(date=today).count()} total)")
print(f"Staff Punches Today ({StaffAttendance.objects.filter(date=today).count()} total)")

print("\n--- Checking Machine's Internal Storage for Latest 5 Punches ---\n")
from api.biometric_service import get_device_config
from requests.auth import HTTPDigestAuth
import requests

try:
    ip, port, username, password = get_device_config()
    auth = HTTPDigestAuth("admin", "Musele@2026")
    url = f"http://{ip}:{port}/ISAPI/AccessControl/AcsEvent?format=json"

    payload1 = {
        "AcsEventCond": {
            "searchID": "99",
            "searchResultPosition": 0,
            "maxResults": 1,
            "major": 0,
            "minor": 0,
            "startTime": "1970-01-01T00:00:00+08:00",
            "endTime": "2035-12-31T23:59:59+08:00"
        }
    }
    
    res1 = requests.post(url, json=payload1, auth=auth, timeout=10)
    total = res1.json().get("AcsEventSearchResult", {}).get("totalMatches", 0)
    print(f"Total Punches recorded in Machine's entire lifetime: {total}")
    
    if total > 0:
        start_pos = max(0, total - 5)
        payload2 = {
            "AcsEventCond": {
                "searchID": "100",
                "searchResultPosition": start_pos,
                "maxResults": 5,
                "major": 0,
                "minor": 0,
                "startTime": "1970-01-01T00:00:00+08:00",
                "endTime": "2035-12-31T23:59:59+08:00"
            }
        }
        res2 = requests.post(url, json=payload2, auth=auth, timeout=10)
        events = res2.json().get("AcsEventSearchResult", {}).get("InfoList", [])
        for e in events:
            print(f"  - Machine Time: {e.get('time')} | Machine ID Sent: {e.get('employeeNoString')} | Status: {e.get('attendanceStatus')}")
except Exception as e:
    print(f"Failed to query machine: {e}")

print("\n-------------------------------------------------\n")
