import fitz  # PyMuPDF

def check_form_content(pdf_path):
    """Check if Form 3J and other forms have content"""
    print("=" * 70)
    print("FORM CONTENT VERIFICATION")
    print("=" * 70)
    print(f"\nFile: {pdf_path}\n")
    
    try:
        doc = fitz.open(pdf_path)
        
        forms_found = {}
        
        for i in range(doc.page_count):
            page = doc[i]
            text = page.get_text()
            
            # Check for form headings
            if "FORM 3J" in text or "Form 3J" in text:
                forms_found['Form 3J'] = {
                    'page': i + 1,
                    'content_length': len(text),
                    'preview': text[text.find('FORM 3J'):text.find('FORM 3J')+500] if 'FORM 3J' in text else text[text.find('Form 3J'):text.find('Form 3J')+500]
                }
            
            if "FORM 3A" in text or "Form 3A" in text:
                forms_found['Form 3A'] = {
                    'page': i + 1,
                    'content_length': len(text),
                    'preview': text[text.find('FORM 3A'):text.find('FORM 3A')+500] if 'FORM 3A' in text else text[text.find('Form 3A'):text.find('Form 3A')+500]
                }
            
            if "FORM 4A" in text or "Form 4A" in text:
                forms_found['Form 4A'] = {
                    'page': i + 1,
                    'content_length': len(text),
                    'preview': text[text.find('FORM 4A'):text.find('FORM 4A')+500] if 'FORM 4A' in text else text[text.find('Form 4A'):text.find('Form 4A')+500]
                }
        
        print("\n📋 FORMS DETECTED:")
        print("-" * 70)
        
        for form_name, details in forms_found.items():
            print(f"\n✅ {form_name}")
            print(f"   Page: {details['page']}")
            print(f"   Content Length: {details['content_length']} characters")
            print(f"   Preview:")
            print(f"   {details['preview'][:300]}...")
        
        if not forms_found:
            print("\n⚠️  No forms detected in the PDF")
        
        doc.close()
        
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")

if __name__ == "__main__":
    # Check the newly generated PDF
    pdf_file = r"c:\Users\USER\Downloads\TenderEase\TenderEase\bid-scribe-forge-main\test-samples\ENHANCED_RFP_SAMPLE.pdf"
    check_form_content(pdf_file)
