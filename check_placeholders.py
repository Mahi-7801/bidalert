import fitz  # PyMuPDF

def check_placeholder_replacement(pdf_path):
    """Check if placeholders are being replaced with actual values"""
    print("=" * 70)
    print("PLACEHOLDER REPLACEMENT VERIFICATION")
    print("=" * 70)
    print(f"\nFile: {pdf_path}\n")
    
    try:
        doc = fitz.open(pdf_path)
        
        # Check for unreplaced placeholders
        unreplaced_placeholders = []
        replaced_examples = []
        
        for i in range(doc.page_count):
            page = doc[i]
            text = page.get_text()
            
            # Check for common placeholder patterns
            if '{{' in text and '}}' in text:
                # Extract the placeholder
                import re
                placeholders = re.findall(r'\{\{([^}]+)\}\}', text)
                for placeholder in placeholders:
                    if placeholder not in [p[0] for p in unreplaced_placeholders]:
                        unreplaced_placeholders.append((placeholder, i + 1))
            
            # Check for replaced values (looking for actual data)
            if 'fdsfsfd' in text:  # District value from test
                replaced_examples.append(('District', 'fdsfsfd', i + 1))
            if 'ACHARYA NAGARJUNA UNIVERSITY' in text:
                replaced_examples.append(('Department', 'ACHARYA NAGARJUNA UNIVERSITY', i + 1))
            if 'software' in text and 'Construction of software' in text:
                replaced_examples.append(('Project_Title', 'software', i + 1))
        
        print("\n📋 REPLACEMENT STATUS:")
        print("-" * 70)
        
        if unreplaced_placeholders:
            print(f"\n⚠️  UNREPLACED PLACEHOLDERS FOUND: {len(unreplaced_placeholders)}")
            for placeholder, page_num in unreplaced_placeholders[:10]:
                print(f"   - {{{{ {placeholder} }}}} on page {page_num}")
        else:
            print("\n✅ No unreplaced placeholders detected!")
        
        if replaced_examples:
            print(f"\n✅ SUCCESSFULLY REPLACED VALUES: {len(replaced_examples)}")
            for field, value, page_num in replaced_examples[:10]:
                print(f"   - {field}: '{value}' on page {page_num}")
        
        doc.close()
        
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")

if __name__ == "__main__":
    pdf_file = r"c:\Users\USER\Downloads\TenderEase\TenderEase\bid-scribe-forge-main\test-samples\ENHANCED_RFP_SAMPLE.pdf"
    check_placeholder_replacement(pdf_file)
