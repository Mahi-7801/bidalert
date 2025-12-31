
import requests
import json
import os

def regenerate_and_check():
    url = "http://localhost:8011/api/generate-rfp-pdf"
    payload = {
        "nameOfWork": "software",
        "tenderCategory": "Consultancy",
        "department": "A P State Seed Certification Authority",
        "bidId": "BID-2025-864881",
        "estimatedCost": "500000000",
        "emdAmount": "25,000.00",
        "state": "Andhra Pradesh",
        "district": "Guntur",
        "beneficiaryName": "MD, APSSCA",
        "contractDuration": "12 months",
        "vendorType": "Proprietor",
        "organizationType": "Government",
        "communityCategory": "ST",
        "qualificationCriteria": "fdsfdsfdsf",
        "averageTurnover": "5000000000000",
        "paymentTerms": "fygygygygygygygyh",
        # Set some booleans
        "labour_license": True,
        "firm_registration": True,
        "iso_certification": True,
        "empanelment_certificate": True,
        "turnover_certificate": True,
        "itr": True,
        "emd": True,
        "cancelled_cheque": True,
        "authorization_letter": True,
        "power_of_attorney": True,
        "aadhaar_card": True,
        "pan_card": True,
        "quotation_bid": True,
        "tds_cert": True,
        "other_technical_doc": True,
        "other_supporting_docs": True
    }

    print("Sending request to regenerate PDF...")
    try:
        response = requests.post(url, json=payload)
        if response.status_code == 200:
            result = response.json()
            filename = result['filename']
            download_url = result['download_url']
            print(f"Success: {filename} generated.")
            
            # Now analyze the newly generated file
            # Note: The file is in the UPLOAD_DIR on the server
            # Since I'm local, I can check the file in ./uploads (or wherever UPLOAD_DIR points)
            # UPLOAD_DIR is defined in backend_api.py as Path("uploads")
            local_path = os.path.join("uploads", filename)
            
            from check_pdf_mistakes import analyze_pdf_mistakes
            analyze_pdf_mistakes(local_path)
            
        else:
            print(f"Error: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"Failed to connect: {e}")

if __name__ == "__main__":
    regenerate_and_check()
