from pdf_generator_analyzer import generate_rfp_pmc_pdf
from datetime import datetime

def generate_user_rfp():
    # Exact data from the USER_REQUEST
    tender_data = {
        'nameOfWork': 'software developement',
        'tenderCategory': 'Work Tender',
        'department': 'A P STATE HOUSING CORPORATION LIMITED',
        'projectType': 'RFQ – Tenders',
        'bidToRA': 'Yes',
        'bidId': 'BID-2025-655513',
        'bidStartDate': '12/22/2025',
        'bidEndDate': '01/29/2026',
        'preBidMeeting': 'Yes',
        'emdMode': 'Offline',
        'preBidLocation': 'https://grok.com/c/7bdce528-a258-4542-af71-e52a84201c60',
        'preBidMode': 'Offline',
        'state': 'Arunachal Pradesh',
        'district': 'guntur',
        'mandal': 'guntur',
        'city': 'guntur',
        'sector': 'Healthcare & Medical',
        'productClassification': 'dgdsfdsfdsfsdfdscxvdffdsfdsfsdfdsf',
        'boq': 'vdsgfgsgdsfdsfdsfdsfdsf',
        'estimatedCost': '5,00,00,00,00,000',
        'emdAmount': '2,00,000',
        'pbg': '10%',
        'contractStartDate': '12/22/2025',
        'contractEndDate': '01/29/2026',
        'contractDuration': '12 months',
        'beneficiaryName': 'mahi',
        'bankName': 'kotaka',
        'accountNumber': '1254365869841',
        'ifscCode': 'SFSS12456',
        'branchName': 'guntur',
        'yearsOfExperience': '3 Years',
        'similarWorkCriteria': 'One completed similar work costing NOT LESS THAN 80% of the Estimated Cost',
        'similarWorks': [
            {
                'nameOfWork': 'softeware',
                'department': 'mahi',
                'value': '10,00,00,00,000',
                'completionDate': '01/30/2026'
            }
        ],
        'vendorType': 'Proprietor',
        'exemptions': ['Experience', 'Turnover', 'EMD', 'Startup / MSME'],
        # Flags for forms (though current logic generates all)
        'form_3A': True, 'form_3B': True, 'form_3C': True, 'form_3D': True,
        'form_3E': True, 'form_3F': True, 'form_3G': True, 'form_3H': True,
        'form_3I': True, 'form_3J': True, 'form_3K': True, 'form_4A': True,
        'form_4B': True
    }

    print("Generating Professional 106+ Page RFP with User Data...")
    filename = "AP_Housing_Corp_Software_RFP.pdf"
    path = generate_rfp_pmc_pdf(tender_data, filename)
    print(f"\n✅ Professional RFP successfully generated: {path}")
    
    # Verify page count
    import pdfplumber
    with pdfplumber.open(path) as pdf:
        print(f"Total Pages: {len(pdf.pages)}")

if __name__ == "__main__":
    generate_user_rfp()
