import pdfplumber

def verify_generated():
    pdf_path = 'GOP_Maritime_Board_RFP_Fishing_Harbours.pdf'
    with pdfplumber.open(pdf_path) as pdf:
        for i, page in enumerate(pdf.pages):
            print(f"--- PAGE {i+1} ---")
            print(page.extract_text())
            print("="*50)

if __name__ == "__main__":
    verify_generated()
