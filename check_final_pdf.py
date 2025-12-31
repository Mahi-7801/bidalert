import pdfplumber

def check_pages():
    pdf_path = 'GOP_Maritime_Board_RFP_Fishing_Harbours.pdf'
    with pdfplumber.open(pdf_path) as pdf:
        print(f"Total Pages Generated: {len(pdf.pages)}")
        # Look specifically at page 26
        if len(pdf.pages) >= 26:
            print(f"\n--- PAGE 26 Content ---")
            print(pdf.pages[25].extract_text())
        
        # Also look for the Beneficiary section
        print("\n--- Searching for Beneficiary Details ---")
        for i, page in enumerate(pdf.pages):
            text = page.extract_text()
            if "BENEFICIARY DETAILS" in text:
                print(f"Found on Page {i+1}:")
                print(text)
                break

if __name__ == "__main__":
    check_pages()
