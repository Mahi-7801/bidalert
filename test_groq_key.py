import requests
import json

import os
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_BASE_URL = "https://api.groq.com/openai/v1/chat/completions"

def test_groq():
    print(f"Testing Groq API with Key: {GROQ_API_KEY[:10]}...")
    try:
        response = requests.post(
            GROQ_BASE_URL,
            headers={
                "Authorization": f"Bearer {GROQ_API_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "messages": [{"role": "user", "content": "Hello, are you active?"}],
                "model": "llama-3.3-70b-versatile"
            },
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            result = response.json()
            content = result.get("choices", [{}])[0].get("message", {}).get("content", "")
            print(f"✅ SUCCESS! Response: {content}")
        else:
            print(f"❌ FAILED! Error: {response.text}")
            
    except Exception as e:
        print(f"❌ ERROR: {str(e)}")

if __name__ == "__main__":
    test_groq()
