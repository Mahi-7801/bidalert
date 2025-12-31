import fitz  # PyMuPDF
import sys

def analyze_pdf(pdf_path):
    """Analyze PDF for common issues"""
    print("=" * 70)
    print("PDF ANALYSIS REPORT")
    print("=" * 70)
    print(f"\nFile: {pdf_path}\n")
    
    try:
        doc = fitz.open(pdf_path)
        total_pages = doc.page_count
        
        print(f"📄 Total Pages: {total_pages}")
        print("\n" + "-" * 70)
        print("PAGE-BY-PAGE ANALYSIS:")
        print("-" * 70)
        
        blank_pages = []
        pages_with_issues = []
        
        for i in range(total_pages):
            page = doc[i]
            text = page.get_text().strip()
            text_length = len(text)
            
            # Check for blank or nearly blank pages
            is_blank = text_length < 50  # Less than 50 chars considered blank
            
            status = "✅ OK" if not is_blank else "⚠️  BLANK/MINIMAL"
            
            if is_blank:
                blank_pages.append(i + 1)
            
            print(f"Page {i+1:3d}: {text_length:5d} chars - {status}")
            
            # Show first 100 chars of content for first few pages
            if i < 5 and text_length > 0:
                preview = text[:100].replace('\n', ' ')
                print(f"         Preview: {preview}...")
        
        print("\n" + "=" * 70)
        print("SUMMARY:")
        print("=" * 70)
        
        if blank_pages:
            print(f"\n⚠️  BLANK PAGES FOUND: {len(blank_pages)} pages")
            print(f"   Page numbers: {blank_pages}")
        else:
            print("\n✅ No blank pages detected!")
        
        print(f"\n📊 Statistics:")
        print(f"   - Total pages: {total_pages}")
        print(f"   - Content pages: {total_pages - len(blank_pages)}")
        print(f"   - Blank pages: {len(blank_pages)}")
        
        if blank_pages:
            print(f"\n💡 Recommendation: Remove blank pages at positions: {blank_pages}")
        
        doc.close()
        
    except Exception as e:
        print(f"\n❌ Error analyzing PDF: {str(e)}")
        return False
    
    return True

if __name__ == "__main__":
    pdf_file = r"c:\Users\USER\Downloads\TenderEase\TenderEase\bid-scribe-forge-main\test-samples\RFP_BID-2025-960049_3fec7326.pdf"
    analyze_pdf(pdf_file)
