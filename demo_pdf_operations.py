"""
Demo Script for PDF Generator and Analyzer
This demonstrates how to:
1. Generate a PDF from tender form data
2. Analyze an existing PDF
3. Extract tables and images from PDFs
"""

import json
from pdf_generator_analyzer import (
    generate_tender_pdf,
    analyze_pdf,
    PDFAnalyzer
)

# Your tender form data
tender_form_data = {
    'nameOfWork': 'software developement',
    'tenderCategory': 'Work Tender',
    'department': 'A P STATE HOUSING CORPORATION LIMITED',
    'projectType': 'RFQ – Tenders',
    'bidToRA': 'No',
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
    'estimatedCost': '500000000000',
    'emdAmount': '200000',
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
    'similarWorkCriteria': '80% of Estimated Cost',
    'additionalWorkDescription': 'Description of additional work',
    'averageTurnover': '50000000',
    'exemptions': ['Experience', 'Turnover'],
    'similarWorks': [
        {
            'nameOfWork': 'softeware',
            'department': 'mahi',
            'value': '10000000000',
            'completionDate': '01/30/2026'
        }
    ],
    'vendorType': 'Proprietor',
    'labour_license': True,
    'firm_registration': True,
    'iso_certification': True,
    'empanelment_certificate': False,
    'emd': True,
    'itr': True,
    'turnover_certificate': True,
    'cancelled_cheque': True,
    'authorization_letter': True,
    'power_of_attorney': False,
    'aadhaar_card': True,
    'pan_card': True,
    'gst_registration_certificate': True,
    'form_3A': True,
    'form_3B': True,
    'form_3C': False,
    'form_3D': True,
    'form_4A': True,
    'form_4B': False,
}

def main():
    print("=" * 80)
    print("TENDEREASE PDF GENERATOR AND ANALYZER DEMO")
    print("=" * 80)
    print()
    
    # 1. Generate PDF from form data
    print("📄 STEP 1: Generating PDF from Tender Form Data...")
    print("-" * 80)
    
    output_pdf = 'generated_tender_BID-2025-655513.pdf'
    pdf_path = generate_tender_pdf(tender_form_data, output_pdf)
    print(f"✅ PDF successfully generated: {pdf_path}")
    print()
    
    # 2. Analyze the generated PDF
    print("🔍 STEP 2: Analyzing the Generated PDF...")
    print("-" * 80)
    
    analyzer = PDFAnalyzer(pdf_path)
    
    # Extract text
    print("Extracting text content...")
    text = analyzer.extract_text_advanced()
    print(f"✅ Extracted {len(text)} characters of text")
    print(f"First 200 characters:\n{text[:200]}...")
    print()
    
    # Extract tables
    print("Extracting tables...")
    tables = analyzer.extract_tables()
    print(f"✅ Found {len(tables)} tables")
    if tables:
        for i, table_info in enumerate(tables, 1):
            print(f"   Table {i} on page {table_info['page']}: "
                  f"{len(table_info['data'])} rows")
    print()
    
    # Extract tender-specific data
    print("Extracting tender-specific data...")
    tender_data = analyzer.extract_tender_data()
    print(f"✅ Extracted tender data:")
    for key, value in tender_data.items():
        print(f"   {key}: {value}")
    print()
    
    # 3. Complete analysis using convenience function
    print("🔬 STEP 3: Complete PDF Analysis...")
    print("-" * 80)
    
    analysis_results = analyze_pdf(pdf_path, extract_images=False)
    print(f"✅ Analysis complete:")
    print(f"   - Page count: {analysis_results['page_count']}")
    print(f"   - Text length: {len(analysis_results['text'])} characters")
    print(f"   - Tables found: {len(analysis_results['tables'])}")
    print(f"   - Tender data fields: {len(analysis_results['tender_data'])}")
    print()
    
    # 4. Save analysis results to JSON
    print("💾 STEP 4: Saving Analysis Results...")
    print("-" * 80)
    
    # Remove text content for cleaner JSON (optional)
    analysis_summary = {
        'page_count': analysis_results['page_count'],
        'text_length': len(analysis_results['text']),
        'tables_count': len(analysis_results['tables']),
        'tender_data': analysis_results['tender_data'],
        'tables': analysis_results['tables'][:2] if len(analysis_results['tables']) > 2 else analysis_results['tables']  # First 2 tables only
    }
    
    json_output = 'tender_analysis_BID-2025-655513.json'
    with open(json_output, 'w', encoding='utf-8') as f:
        json.dump(analysis_summary, f, indent=2, ensure_ascii=False)
    print(f"✅ Analysis results saved to: {json_output}")
    print()
    
    # 5. Demonstrate analyzing an existing PDF
    print("📊 STEP 5: Analyzing Existing PDF (if available)...")
    print("-" * 80)
    
    existing_pdfs = [
        'test_rfp.pdf',
        'GeM-Bidding-8225030.pdf',
        'Documnet.pdf'
    ]
    
    for pdf_file in existing_pdfs:
        try:
            print(f"\nAnalyzing: {pdf_file}")
            existing_analyzer = PDFAnalyzer(pdf_file)
            existing_results = existing_analyzer.analyze_complete()
            
            print(f"  ✅ Page count: {existing_results['page_count']}")
            print(f"  ✅ Text extracted: {len(existing_results['text'])} characters")
            print(f"  ✅ Tables found: {len(existing_results['tables'])}")
            
            if existing_results['tender_data']:
                print(f"  ✅ Tender data found:")
                for key, value in existing_results['tender_data'].items():
                    print(f"     - {key}: {value}")
        except FileNotFoundError:
            print(f"  ⚠️  File not found: {pdf_file}")
        except Exception as e:
            print(f"  ❌ Error analyzing {pdf_file}: {e}")
    
    print()
    print("=" * 80)
    print("✅ DEMO COMPLETE!")
    print("=" * 80)
    print()
    print("Summary of capabilities:")
    print("✓ Generate professional tender PDFs from form data")
    print("✓ Extract text from existing PDFs")
    print("✓ Extract tables from PDFs")
    print("✓ Extract tender-specific information using pattern matching")
    print("✓ Perform OCR on scanned documents (if needed)")
    print("✓ Extract images from PDFs (if needed)")
    print()
    print("Generated files:")
    print(f"  - {output_pdf}")
    print(f"  - {json_output}")
    print()

if __name__ == "__main__":
    main()
