import os
import sys
import django

sys.path.append(r'd:\Mari\Fitness Studio\backend')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mufi_backend.settings')
django.setup()

import requests
from requests.auth import HTTPDigestAuth
from api.biometric_service import get_device_config
import json

try:
    print("Fetching the absolute latest 20 punches from the device...")
    ip, port, username, password = get_device_config()
    auth = HTTPDigestAuth(username, password)
    
    url = f"http://{ip}:{port}/ISAPI/AccessControl/AcsEvent?format=json"
    
    # 1. Get total matches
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
    data1 = res1.json()
    total = data1.get("AcsEventSearchResult", {}).get("totalMatches", 0)
    print(f"Total Punches on Device: {total}")
    
    if total > 0:
        start_pos = max(0, total - 20)
        payload2 = {
            "AcsEventCond": {
                "searchID": "100",
                "searchResultPosition": start_pos,
                "maxResults": 20,
                "major": 0,
                "minor": 0,
                "startTime": "1970-01-01T00:00:00+08:00",
                "endTime": "2035-12-31T23:59:59+08:00"
            }
        }
        res2 = requests.post(url, json=payload2, auth=auth, timeout=10)
        data2 = res2.json()
        print("\nLast 20 Punches JSON:")
        print(json.dumps(data2, indent=2))

except Exception as e:
    print(f"Error: {e}")
