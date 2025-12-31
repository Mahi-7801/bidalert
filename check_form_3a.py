import fitz  # PyMuPDF

def check_form_3a_content(pdf_path):
    """Check Form 3A content specifically"""
    print("=" * 70)
    print("FORM 3A CONTENT CHECK")
    print("=" * 70)
    print(f"\nFile: {pdf_path}\n")
    
    try:
        doc = fitz.open(pdf_path)
        
        for i in range(doc.page_count):
            page = doc[i]
            text = page.get_text()
            
            if 'FORM 3A' in text:
                print(f"\n✅ Found Form 3A on page {i + 1}")
                print("\n" + "=" * 70)
                print("FORM 3A CONTENT:")
                print("=" * 70)
                
                # Extract Form 3A section
                start_idx = text.find('FORM 3A')
                end_idx = text.find('29 December 2025', start_idx)
                if end_idx == -1:
                    end_idx = len(text)
                
                form_content = text[start_idx:end_idx]
                print(form_content[:1500])  # First 1500 characters
                
                # Check for specific replacements
                print("\n" + "=" * 70)
                print("REPLACEMENT CHECK:")
                print("=" * 70)
                
                checks = {
                    'District': 'fdsfsfd' in form_content,
                    'Department': 'ACHARYA NAGARJUNA UNIVERSITY' in form_content,
                    'Project_Title': 'software' in form_content,
                    'Date': '29-12-2025' in form_content or '29 December 2025' in form_content,
                }
                
                for field, found in checks.items():
                    status = "✅" if found else "❌"
                    print(f"{status} {field}: {'Replaced' if found else 'NOT REPLACED'}")
                
                break
        
        doc.close()
        
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")

if __name__ == "__main__":
    pdf_file = r"c:\Users\USER\Downloads\TenderEase\TenderEase\bid-scribe-forge-main\test-samples\ENHANCED_RFP_SAMPLE.pdf"
    check_form_3a_content(pdf_file)
