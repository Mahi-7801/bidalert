
import pdfplumber

with pdfplumber.open(r"uploads\RFP_software_BID-2025-864881.pdf") as pdf:
    page = pdf.pages[43] # Page 44
    print(page.extract_text())
