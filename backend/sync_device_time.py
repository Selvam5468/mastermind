import os
import django
import requests
from requests.auth import HTTPDigestAuth
from datetime import datetime

# Setup Django before importing any Django models
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "mufi_backend.settings")
django.setup()

from api.biometric_service import get_device_config

try:
    print("Fixing the Hikvision Device Clock to match the computer's time...")
    ip, port, username, password = get_device_config()
    auth = HTTPDigestAuth(username, password)
    
    url = f"http://{ip}:{port}/ISAPI/System/time"
    
    # 1. GET the current time structure
    get_res = requests.get(url, auth=auth, timeout=10)
    if get_res.status_code != 200:
        print("Failed to get current time format.")
        print(get_res.text)
        exit(1)
        
    xml_data = get_res.text
    print("Original Device Time XML:")
    print(xml_data)
    
    # 2. Modify the <localTime> tag
    import re
    # We will format the current India Time but append +08:00 so the machine's CST timezone accepts it and doesn't shift the display time!
    now_str = datetime.now().strftime("%Y-%m-%dT%H:%M:%S+08:00")

    # Replace anything between <localTime> and </localTime>
    new_xml = re.sub(r'<localTime>.*?</localTime>', f'<localTime>{now_str}</localTime>', xml_data)
    # Also ensure timeMode is manual
    new_xml = re.sub(r'<timeMode>.*?</timeMode>', '<timeMode>manual</timeMode>', new_xml)
    
    print("\nSending Updated Time XML:")
    print(new_xml)
    
    # 3. PUT the modified XML back
    response = requests.put(url, data=new_xml, auth=auth, timeout=10)
    
    if response.status_code == 200:
        print(f"\nSUCCESS! The device clock has been permanently fixed and set to: {now_str}")
        print("Any new punches you make from now on will have the correct 2026 date and will instantly appear in the UI!")
    else:
        print(f"\nFailed to set time. Status Code: {response.status_code}")
        print(response.text)

except Exception as e:
    print(f"Error: {e}")
