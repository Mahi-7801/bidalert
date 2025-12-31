"""
Test script to generate a sample RFP PDF with enhanced formatting
This demonstrates all the improvements made to the PDF generator
"""

import sys
import os
from datetime import datetime

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from pdf_generator_analyzer import generate_rfp_pmc_pdf

# Sample tender data for testing
sample_tender_data = {
    'department': 'A P STATE HOUSING CORPORATION LIMITED',
    'nameOfWork': 'Construction of Integrated Township with Modern Infrastructure and Amenities',
    'contractDuration': '24 Months',
    'estimatedCost': '₹ 50,00,00,000',
    'bidId': f'BID-2025-{datetime.now().strftime("%m%d%H%M")}',
    'district': 'Visakhapatnam',
    'state': 'Andhra Pradesh',
    'bidStartDate': '15-01-2025',
    'bidEndDate': '15-02-2025',
    'emdAmount': '₹ 50,00,000',
    'tenderCategory': 'Works',
    'projectType': 'Construction',
    
    # Vendor details
    'vendorType': 'Registered Contractor',
    'organizationType': 'Private Limited Company',
    'communityCategory': 'General',
    'qualificationCriteria': 'Class-I Contractor with 10+ years experience',
    'averageTurnover': '₹ 100 Crores (Last 3 Years)',
    'paymentTerms': 'Milestone-based with 90 days credit',
    
    # Document checklist
    'labour_license': True,
    'firm_registration': True,
    'iso_certification': True,
    'empanelment_certificate': True,
    'turnover_certificate': True,
    'itr': True,
    'emd': True,
    'cancelled_cheque': True,
    'authorization_letter': True,
    'power_of_attorney': False,
    'aadhaar_card': True,
    'pan_card': True,
    'quotation_bid': True,
    'tds_cert': True,
    'other_technical_doc': True,
    'other_supporting_docs': False,
    
    # Form selections (example)
    'form_3A': True,
    'form_3B': True,
    'form_4A': True,
    'form_5': True,
    
    # Additional details
    'applicantType': 'sole applicant',
    'firmName': 'ABC Construction Pvt. Ltd.',
    'firmAddress': '123, Industrial Area, Phase-II, Visakhapatnam - 530001, Andhra Pradesh',
    'amountFigures': '₹ 48,50,00,000',
    'amountWords': 'Rupees Forty Eight Crores Fifty Lakhs Only',
    'totalQuote': '₹ 48,50,00,000 (including all taxes)',
}

def main():
    print("=" * 70)
    print("ENHANCED PDF GENERATOR - TEST SCRIPT")
    print("=" * 70)
    print()
    print("📄 Generating sample RFP PDF with enhanced formatting...")
    print()
    
    # Output path
    output_dir = os.path.join(os.path.dirname(__file__), 'test-samples')
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, 'ENHANCED_RFP_SAMPLE.pdf')
    
    try:
        # Generate the PDF
        result_path = generate_rfp_pmc_pdf(sample_tender_data, output_path)
        
        print("✅ PDF Generated Successfully!")
        print()
        print(f"📍 Location: {result_path}")
        print(f"📊 File Size: {os.path.getsize(result_path) / 1024:.2f} KB")
        print()
        print("=" * 70)
        print("ENHANCED FEATURES INCLUDED:")
        print("=" * 70)
        print("✓ Professional header with dual-line design")
        print("✓ Enhanced footer with three-column layout")
        print("✓ Numbered section headings with blue boxes")
        print("✓ Hierarchical subsection numbering (X.Y format)")
        print("✓ Improved content text with justified alignment")
        print("✓ Enhanced field display with backgrounds")
        print("✓ Professional tables with alternating row colors")
        print("✓ Consistent blue color scheme (#2962FF)")
        print("✓ Better spacing and typography throughout")
        print("✓ Automatic page breaks and header repetition")
        print("=" * 70)
        print()
        print("🎨 Color Palette Used:")
        print("   • Primary Blue: #2962FF (RGB 41, 98, 255)")
        print("   • Light Blue: #6495ED (RGB 100, 149, 237)")
        print("   • Background: #F0F5FF (RGB 240, 245, 255)")
        print("   • Text: #282828 (RGB 40, 40, 40)")
        print()
        print("📖 For complete formatting details, see:")
        print("   ENHANCED_PDF_FORMATTING_GUIDE.md")
        print()
        
    except Exception as e:
        print(f"❌ Error generating PDF: {str(e)}")
        import traceback
        traceback.print_exc()
        return 1
    
    return 0

if __name__ == "__main__":
    exit(main())
