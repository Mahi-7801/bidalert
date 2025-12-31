import requests
import json

BASE_URL = "http://localhost:8011/api/ai"

def test_endpoints():
    print("🚀 Testing AI Endpoints...")
    
    # 1. Analyze Text
    try:
        print("\n1. Testing /analyze-text")
        res = requests.post(
            f"{BASE_URL}/analyze-text", 
            json={"text": "sample text", "documentType": "RFP"}
        )
        print(f"   Status: {res.status_code}")
        if res.status_code == 200:
            print(f"   Response: {res.json()}")
        else:
            print(f"   Error: {res.text}")
    except Exception as e:
        print(f"   ❌ Connection failed: {e}")

    # 2. Chat Text
    try:
        print("\n2. Testing /chat-text")
        res = requests.post(
            f"{BASE_URL}/chat-text", 
            json={"question": "hello", "context": "ctx", "history": []}
        )
        print(f"   Status: {res.status_code}")
    except Exception as e:
        print(f"   ❌ Connection failed: {e}")

if __name__ == "__main__":
    test_endpoints()
