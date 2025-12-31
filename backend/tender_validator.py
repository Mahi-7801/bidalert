"""
Tender Document Validation Module
Validates tender data and identifies missing/incomplete fields
"""

def validate_tender_data(tender_data):
    """
    Validates tender data and returns missing/incomplete fields
    
    Returns:
        dict: {
            'is_valid': bool,
            'missing_fields': list of dict with field details,
            'completion_percentage': float
        }
    """
    
    # Define required fields with their categories
    required_fields = {
        'Basic Tender Identification': [
            {'key': 'nameOfWork', 'label': 'Name of the Work', 'type': 'text'},
            {'key': 'tenderCategory', 'label': 'Tender Category', 'type': 'text'},
            {'key': 'department', 'label': 'Department / Organisation', 'type': 'text'},
            {'key': 'projectType', 'label': 'Project Type', 'type': 'text'},
            {'key': 'bidToRA', 'label': 'Bid to RA Enabled', 'type': 'text'},
        ],
        'Bid Details': [
            {'key': 'bidId', 'label': 'Generated Bid ID', 'type': 'text'},
            {'key': 'bidStartDate', 'label': 'Bid Start Date', 'type': 'date'},
            {'key': 'bidEndDate', 'label': 'Bid End Date', 'type': 'date'},
            {'key': 'preBidMeeting', 'label': 'Pre-Bid Meeting', 'type': 'text'},
            {'key': 'emdMode', 'label': 'EMD Mode', 'type': 'text'},
        ],
        'Location Details': [
            {'key': 'state', 'label': 'State', 'type': 'text'},
            {'key': 'district', 'label': 'District', 'type': 'text'},
            {'key': 'mandal', 'label': 'Mandal / Taluka', 'type': 'text'},
            {'key': 'city', 'label': 'City / Specific Area', 'type': 'text'},
        ],
        'Sector & Classification': [
            {'key': 'sector', 'label': 'Sector', 'type': 'text'},
            {'key': 'productClassification', 'label': 'Product/Service/Work Classification', 'type': 'text'},
            {'key': 'boq', 'label': 'BOQ (Bill of Quantities)', 'type': 'text'},
        ],
        'Budget Details': [
            {'key': 'estimatedCost', 'label': 'Benchmark Value / Estimated Cost', 'type': 'number'},
            {'key': 'emdAmount', 'label': 'EMD (Earnest Money Deposit)', 'type': 'number'},
            {'key': 'pbg', 'label': 'Performance Bank Guarantee (PBG)', 'type': 'text'},
            {'key': 'contractStartDate', 'label': 'Contract Start Date', 'type': 'date'},
            {'key': 'contractEndDate', 'label': 'Contract End Date', 'type': 'date'},
            {'key': 'contractDuration', 'label': 'Contract Duration', 'type': 'text'},
            {'key': 'paymentTerms', 'label': 'Payment Terms', 'type': 'text'},
        ],
        'Beneficiary Details': [
            {'key': 'beneficiaryName', 'label': 'Beneficiary Name', 'type': 'text'},
            {'key': 'bankName', 'label': 'Bank Name', 'type': 'text'},
            {'key': 'accountNumber', 'label': 'Account Number', 'type': 'text'},
            {'key': 'ifscCode', 'label': 'IFSC Code', 'type': 'text'},
            {'key': 'branchName', 'label': 'Branch Name', 'type': 'text'},
        ],
        'Technical Requirements': [
            {'key': 'yearsOfExperience', 'label': 'Years of Experience Required', 'type': 'text'},
            {'key': 'qualificationCriteria', 'label': 'Technical Qualification Criteria', 'type': 'text'},
            {'key': 'averageTurnover', 'label': 'Average Annual Turnover', 'type': 'text'},
            {'key': 'exemptions', 'label': 'Exemptions Applicable', 'type': 'list'},
        ],
        'Vendor Information': [
            {'key': 'vendorType', 'label': 'Vendor Constitution / Vendor Type', 'type': 'text'},
            {'key': 'communityCategory', 'label': 'Community / Social Category', 'type': 'text'},
            {'key': 'organizationType', 'label': 'Organization Type / Affiliation', 'type': 'text'},
        ],
        'Document Checklist': [
            {'key': 'labour_license', 'label': 'Labour License', 'type': 'bool'},
            {'key': 'firm_registration', 'label': 'Firm Registration', 'type': 'bool'},
            {'key': 'iso_certification', 'label': 'ISO Certification', 'type': 'bool'},
            {'key': 'emd', 'label': 'EMD Receipt', 'type': 'bool'},
            {'key': 'itr', 'label': 'ITR Document', 'type': 'bool'},
            {'key': 'turnover_certificate', 'label': 'Turnover Certificate', 'type': 'bool'},
            {'key': 'cancelled_cheque', 'label': 'Cancelled Cheque', 'type': 'bool'},
            {'key': 'authorization_letter', 'label': 'Authorization Letter', 'type': 'bool'},
            {'key': 'aadhaar_card', 'label': 'Aadhaar Card', 'type': 'bool'},
            {'key': 'pan_card', 'label': 'PAN Card', 'type': 'bool'},
            {'key': 'quotation_bid', 'label': 'Price Quotation / Financial Bid', 'type': 'bool'},
            {'key': 'tds_cert', 'label': 'TDS Certificate', 'type': 'bool'},
        ]
    }
    
    missing_fields = []
    total_fields = 0
    filled_fields = 0
    
    # Check each category
    for category, fields in required_fields.items():
        for field in fields:
            total_fields += 1
            value = tender_data.get(field['key'])
            
            # Check if field is missing or empty
            is_missing = False
            if field.get('type') == 'bool':
                # For boolean checklists, False means document not submitted/checked
                # However, only flag as "Missing" if it's strictly required.
                # Assuming all items in the list are mandatory for completeness score
                if value is False:
                    is_missing = True
            elif field.get('type') == 'list':
                if not value or len(value) == 0:
                    is_missing = True
            elif value is None or value == '' or value == 'N/A':
                is_missing = True
            elif isinstance(value, str) and value.strip() == '':
                is_missing = True
            
            if is_missing:
                missing_fields.append({
                    'category': category,
                    'key': field['key'],
                    'label': field['label'],
                    'type': field['type'],
                    'current_value': value or '',
                    'status': 'Missing'
                })
            else:
                filled_fields += 1
    
    # Calculate completion percentage
    completion_percentage = (filled_fields / total_fields * 100) if total_fields > 0 else 0
    
    return {
        'is_valid': len(missing_fields) == 0,
        'missing_fields': missing_fields,
        'completion_percentage': round(completion_percentage, 2),
        'total_fields': total_fields,
        'filled_fields': filled_fields
    }


def format_validation_report(validation_result):
    """
    Format validation result as a readable report
    """
    report = {
        'summary': {
            'status': 'Complete' if validation_result['is_valid'] else 'Incomplete',
            'completion': f"{validation_result['completion_percentage']}%",
            'filled': validation_result['filled_fields'],
            'total': validation_result['total_fields'],
            'missing': len(validation_result['missing_fields'])
        },
        'missing_data': validation_result['missing_fields']
    }
    
    return report
