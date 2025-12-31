import pdfplumber

pdf_path = r'c:\Users\USER\Downloads\TenderEase\TenderEase\bid-scribe-forge-main\supabase\RFP PMC Fishing Harbours Phase II and FLCs - Updated.docx.pdf'
output_path = 'pdf_structure_detailed.txt'

try:
    with pdfplumber.open(pdf_path) as pdf:
        with open(output_path, 'w', encoding='utf-8') as f:
            f.write(f"Total Pages: {len(pdf.pages)}\n\n")
            # Sample every 10 pages to understand the growth
            for i in range(0, len(pdf.pages), 10):
                f.write(f"--- PAGE {i+1} ---\n")
                f.write(pdf.pages[i].extract_text()[:1000] or "[NO TEXT]")
                f.write("\n\n")
    print("Successfully mapped structure")
except Exception as e:
    print(f"Failed: {e}")
