import sys
import os
import json
from pathlib import Path

# Add backend to path to import tender_validator
sys.path.append(os.path.join(os.getcwd(), 'backend'))

try:
    from tender_validator import validate_tender_data
    from pdf_generator_analyzer import generate_rfp_pmc_pdf
except ImportError as e:
    print(f"Error importing modules: {e}")
    # Try importing directly if backend is strictly a package
    try:
        sys.path.append(os.getcwd())
        from backend.tender_validator import validate_tender_data
        from pdf_generator_analyzer import generate_rfp_pmc_pdf
    except ImportError as e2:
        print(f"Retry import failed: {e2}")
        sys.exit(1)

def test_workflow():
    print("🚀 Starting Workflow Simulation Test...\n")

    # 1. Draft Phase - Create incomplete tender data
    print("1️⃣  Phase 1: Draft - User fills partial form")
    draft_data = {
        "nameOfWork": "Construction of Fishing Harbour at Test Location",
        "tenderCategory": "Works",
        "department": "Fisheries Department",
        "projectType": "Infrastructure",
        "bidToRA": "yes",
        "bidId": "BID-TEST-001",
        "bidStartDate": "2024-01-01",
        # Missing bidEndDate
        "preBidMeeting": "yes",
        # Missing emdMode
        "state": "Andhra Pradesh",
        "district": "Visakhapatnam",
        # Missing sector
        "estimatedCost": "50000000",
        
        # Some partial data
        "preBidLocation": "Visakhapatnam HQ", 
        "preBidMode": "Offline"
    }
    print(f"   Draft Data Created with missing fields: bidEndDate, emdMode, sector, etc.")

    # 2. Generation Phase (Initial)
    print("\n2️⃣  Phase 2: Initial Generation (Draft PDF)")
    output_path = "test_draft_output.pdf"
    try:
        # We need to make sure the function accepts the data format
        # The generate_rfp_pmc_pdf takes (data, output_path)
        pdf_path = generate_rfp_pmc_pdf(draft_data, output_path)
        print(f"   ✅ PDF Generated successfully at: {pdf_path}")
    except Exception as e:
        print(f"   ❌ PDF Generation Failed: {e}")
        # Continue as generation might fail on extreme missing data but commonly handles it
        pass

    # 3. Validation Phase
    print("\n3️⃣  Phase 3: Validation - Checking for missing data")
    validation_result = validate_tender_data(draft_data)
    
    if validation_result['is_valid']:
        print("   ❌ Validation Unexpectedly Passed (Should be incomplete)")
    else:
        print(f"   ✅ Validation Correctly Identified Missing Data")
        print(f"   Completion: {validation_result['completion_percentage']}%")
        missing_count = len(validation_result['missing_fields'])
        print(f"   Missing Fields Count: {missing_count}")
        
        # Verify specific missing fields
        missing_keys = [f['key'] for f in validation_result['missing_fields']]
        expected_missing = ['bidEndDate', 'emdMode', 'sector', 'beneficiaryName', 'yearsOfExperience']
        
        found_missing = [key for key in expected_missing if key in missing_keys]
        if len(found_missing) > 0:
             print(f"   ✅ Correctly flagged missing fields like: {found_missing[:3]}...")
        else:
             print(f"   ⚠️ Warning: Expected fields not flagged. Missing: {missing_keys}")

    # 4. Amendment Phase
    print("\n4️⃣  Phase 4: Amendment - Filling missing fields")
    # Simulate user filling the form in Amendment page
    # We update the draft_data to create amended_data
    amended_data = draft_data.copy()
    amended_data.update({
        "bidEndDate": "2024-02-01",
        "emdMode": "Online",
        "sector": "Marine Infrastructure",
        "productClassification": "Civil Works",
        "boq": "Detailed BOQ attached",
        "emdAmount": "500000",
        "pbg": "5%",
        "contractStartDate": "2024-03-01",
        "contractEndDate": "2025-03-01",
        "contractDuration": "12 Months",
        "beneficiaryName": "Commissioner of Fisheries",
        "bankName": "SBI",
        "accountNumber": "1234567890",
        "ifscCode": "SBIN0001234",
        "branchName": "Main Branch",
        "yearsOfExperience": "5",
        "similarWorkCriteria": "80%",
        "vendorType": "Private Limited Company",
        "mandal": "Urban",
        "city": "Vizag"
    })
    print("   Missing fields populated.")

    # 5. Re-Validation (Internal check before regeneration)
    print("\n5️⃣  Phase 5: Re-Validation")
    revalidation_result = validate_tender_data(amended_data)
    if revalidation_result['is_valid']:
        print("   ✅ Re-validation Passed! Data is complete.")
    else:
        print("   ❌ Re-validation Failed.")
        missing_keys_reval = [f['key'] for f in revalidation_result['missing_fields']]
        print(f"   Still Missing: {missing_keys_reval}")

    # 6. Final Regeneration
    print("\n6️⃣  Phase 6: Final Regeneration (Complete PDF)")
    final_output_path = "test_final_output.pdf"
    try:
        final_pdf_path = generate_rfp_pmc_pdf(amended_data, final_output_path)
        print(f"   ✅ Final PDF Generated successfully at: {final_pdf_path}")
        
        # Verify file size is substantial (110 pages logic)
        if os.path.exists(final_pdf_path):
            size = os.path.getsize(final_pdf_path)
            print(f"   File Size: {size/1024:.2f} KB")
            if size > 5000: # Arbitrary threshold for 'substantial'
                print("   ✅ File size indicates substantial content.")
            else:
                 print("   ⚠️ File size seems small for a 110-page document.")
    except Exception as e:
        print(f"   ❌ Final PDF Generation Failed: {e}")

if __name__ == "__main__":
    test_workflow()
