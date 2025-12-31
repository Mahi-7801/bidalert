
import pdfplumber

with pdfplumber.open(r"uploads\RFP_software_BID-2025-864881.pdf") as pdf:
    page = pdf.pages[42] # Page 43
    print(page.extract_text())
