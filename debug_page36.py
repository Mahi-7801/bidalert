
import pdfplumber

with pdfplumber.open("test_direct.pdf") as pdf:
    text = pdf.pages[35].extract_text()
    if "(designation" in text:
        print("FOUND DESIGNATION")
    else:
        print("NOT FOUND DESIGNATION")
    print(text)
