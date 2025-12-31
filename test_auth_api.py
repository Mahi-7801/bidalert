
import requests
import json
import sys

# Define the local API endpoint
BASE_URL = "http://localhost:8011/api"

def test_registration():
    print("\n📝 Testing User Registration...")
    url = f"{BASE_URL}/register"
    
    # Generate a random email to avoid duplication errors on repeated runs
    import uuid
    random_suffix = str(uuid.uuid4())[:8]
    email = f"test_user_{random_suffix}@example.com"
    
    payload = {
        "email": email,
        "password": "Password123!",
        "full_name": "Test User",
        "role": "user"
    }
    
    try:
        response = requests.post(url, json=payload)
        
        print(f"   Status Code: {response.status_code}")
        print(f"   Response: {response.text}")
        
        if response.status_code == 200:
            print("✅ Registration Successful")
            return email
        else:
            print("❌ Registration Failed")
            return None
    except Exception as e:
        print(f"❌ Connection Error: {e}")
        print("Note: Ensure backend_api.py is running! (python backend_api.py)")
        return None

def test_login(email):
    if not email:
        print("\n⏩ Skipping Login Test (Registration failed)")
        return
        
    print("\n🔑 Testing User Login...")
    url = f"{BASE_URL}/login"
    
    payload = {
        "email": email,
        "password": "Password123!"
    }
    
    try:
        response = requests.post(url, json=payload)
        
        print(f"   Status Code: {response.status_code}")
        print(f"   Response: {response.text}")
        
        if response.status_code == 200:
            print("✅ Login Successful")
        else:
            print("❌ Login Failed")
    except Exception as e:
        print(f"❌ Connection Error: {e}")

if __name__ == "__main__":
    print(f"🚀 Starting API Test against {BASE_URL}")
    print("="*50)
    
    # 1. Test Registration
    registered_email = test_registration()
    
    # 2. Test Login
    test_login(registered_email)
    
    print("="*50)
