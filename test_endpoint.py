import requests
import time

print("Testing backend endpoint...")
url = "http://localhost:8015/api/verify-bid-documents"
print(f"URL: {url}")

try:
    # POST without file should give 422
    response = requests.post(url) 
    print(f"Status Code: {response.status_code}")
    if response.status_code == 422:
        print("✅ Endpoint exists (422 Unprocessable Content is expected for empty POST)")
    elif response.status_code == 404:
        print("❌ Endpoint NOT found")
    else:
        print(f"Unexpected status: {response.status_code}")
except Exception as e:
    print(f"❌ Connection failed: {e}")
