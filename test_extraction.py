
import requests
import json

url = "http://localhost:8011/api/analyze-documents"
files = {'files': open('test_doc.pdf', 'rb')}

try:
    print("Sending request to", url)
    response = requests.post(url, files=files)
    print("Status Code:", response.status_code)
    try:
        data = response.json()
        print(json.dumps(data, indent=2))
        
        # Verify extraction
        if data['success']:
            analysis = data['analyses'][0]['extracted_data']
            print("\n--- Verification ---")
            print(f"Number: {analysis['registration_number']} (Expected: AP-REG-2024-8899)")
            print(f"Name: {analysis['entity_name']} (Expected: Nexus Infra Projects Pvt Ltd)")
            print(f"Type: {analysis['organization_type']} (Expected: Private Limited Company)")
            if analysis['registration_number'] == "AP-REG-2024-8899":
                print("✅ TEST PASSED")
            else:
                print("❌ TEST FAILED (Data mismatch)")
    except Exception as e:
        print("Response not JSON:", response.text)

except Exception as e:
    print("Request failed:", e)
