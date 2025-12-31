import pdfplumber

pdf_path = r'c:\Users\USER\Downloads\TenderEase\TenderEase\bid-scribe-forge-main\supabase\RFP PMC Fishing Harbours Phase II and FLCs - Updated.docx.pdf'
output_path = 'pdf_text_dump.txt'

try:
    with pdfplumber.open(pdf_path) as pdf:
        with open(output_path, 'w', encoding='utf-8') as f:
            for i, page in enumerate(pdf.pages[:10]): # Just first 10 pages for now
                f.write(f"--- PAGE {i+1} ---\n")
                f.write(page.extract_text() or "[NO TEXT]")
                f.write("\n\n")
    print("Successfully dumped first 10 pages")
except Exception as e:
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(f"Error: {str(e)}")
    print("Failed to dump")
