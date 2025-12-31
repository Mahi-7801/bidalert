
import pdfplumber

with pdfplumber.open("test_direct.pdf") as pdf:
    for i in range(30, 45):
        text = pdf.pages[i].extract_text()
        if "(designation" in text:
            print(f"FOUND DESIGNATION ON PDF PAGE {i+1}")
            print(text)
