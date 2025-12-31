
import pdfplumber

with pdfplumber.open(r"test_direct.pdf") as pdf:
    page = pdf.pages[35] # Page 36
    print(page.extract_text())
