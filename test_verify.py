
import requests
import json

url = "http://localhost:8011/api/analyze-documents"
files = {'files': open('test_doc_verify.pdf', 'rb')}

try:
    print("Testing API extraction logic for Frontend compatibility...")
    response = requests.post(url, files=files)
    
    if response.status_code == 200:
        data = response.json()
        analysis = data['analyses'][0]['extracted_data']
        
        print("\n--- Extracted Data ---")
        print(f"Organization Type:  '{analysis['organization_type']}'")
        
        # Simulate Frontend Logic
        org_type = analysis['organization_type']
        vendor_type_selection = "Unknown"
        
        if org_type:
            orgTypeLower = org_type.lower()
            if 'private limited' in orgTypeLower or 'pvt ltd' in orgTypeLower:
                vendor_type_selection = 'Private Limited Company'
            elif 'partnership' in orgTypeLower:
                vendor_type_selection = 'Partnership Firm'
            elif 'proprietor' in orgTypeLower:
                vendor_type_selection = 'Proprietor'
            elif 'joint' in orgTypeLower or 'consortium' in orgTypeLower:
                vendor_type_selection = 'Joint Vendor'
            else:
                vendor_type_selection = 'Others'
                
        print(f"\n--- Frontend Mapping Logic Simulation ---")
        print(f"Mapped '{org_type}' -> '{vendor_type_selection}'")
        
        if vendor_type_selection == "Private Limited Company":
            print("✅ MAPPING SUCCESSFUL: The frontend will correctly select 'Private Limited Company'")
        else:
            print("❌ MAPPING FAILED")
            
    else:
        print("API Error:", response.text)

except Exception as e:
    print("Test failed:", e)
