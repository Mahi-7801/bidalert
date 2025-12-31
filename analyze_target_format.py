from pdf_generator_analyzer import PDFAnalyzer
import json

def analyze_format(pdf_path):
    analyzer = PDFAnalyzer(pdf_path)
    text = analyzer.extract_text_advanced()
    pages = analyzer.extract_tables()
    
    print(f"Total Characters: {len(text)}")
    print(f"First 3000 chars:\n{text[:3000]}")
    
    # Check for headers/footers or specific markers
    if "LETTER OF INVITATION" in text:
        print("\nFound: LETTER OF INVITATION")
    if "INSTRUCTIONS TO CONSULTANTS" in text:
        print("Found: INSTRUCTIONS TO CONSULTANTS")
    if "DATA SHEET" in text:
        print("Found: DATA SHEET")
        
    # Get first 5 pages text separated
    from PyPDF2 import PdfReader
    reader = PdfReader(pdf_path)
    for i in range(min(5, len(reader.pages))):
        print(f"\n--- PAGE {i+1} ---")
        print(reader.pages[i].extract_text()[:1000])

if __name__ == "__main__":
    analyze_format(r'c:\Users\USER\Downloads\TenderEase\TenderEase\bid-scribe-forge-main\supabase\RFP PMC Fishing Harbours Phase II and FLCs - Updated.docx.pdf')
