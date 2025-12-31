import fitz  # PyMuPDF
import re

def check_duplicate_forms(pdf_path):
    """Check for duplicate form sections in the PDF"""
    print("=" * 70)
    print("DUPLICATE FORM CHECK")
    print("=" * 70)
    print(f"\nFile: {pdf_path}\n")
    
    try:
        doc = fitz.open(pdf_path)
        
        form_occurrences = {}
        
        for i in range(doc.page_count):
            page = doc[i]
            text = page.get_text()
            
            # Find all form headings
            forms = re.findall(r'(FORM\s*\d+[A-Z]*)', text, re.IGNORECASE)
            
            for form in forms:
                form_normalized = form.upper().strip()
                if form_normalized not in form_occurrences:
                    form_occurrences[form_normalized] = []
                form_occurrences[form_normalized].append(i + 1)
        
        print("\n📋 FORM OCCURRENCES:")
        print("-" * 70)
        
        duplicates_found = False
        
        for form, pages in sorted(form_occurrences.items()):
            count = len(pages)
            if count > 1:
                duplicates_found = True
                print(f"\n⚠️  {form}: {count} occurrences")
                print(f"   Pages: {pages}")
            else:
                print(f"✅ {form}: 1 occurrence (Page {pages[0]})")
        
        print("\n" + "=" * 70)
        print("SUMMARY:")
        print("=" * 70)
        
        if duplicates_found:
            print("\n⚠️  DUPLICATE FORMS DETECTED!")
        else:
            print("\n✅ No duplicate forms detected!")
        
        print(f"\nTotal unique forms: {len(form_occurrences)}")
        print(f"Total form occurrences: {sum(len(pages) for pages in form_occurrences.values())}")
        
        doc.close()
        
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")

if __name__ == "__main__":
    pdf_file = r"c:\Users\USER\Downloads\TenderEase\TenderEase\bid-scribe-forge-main\test-samples\ENHANCED_RFP_SAMPLE.pdf"
    check_duplicate_forms(pdf_file)
