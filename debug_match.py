
import pdfplumber
import re

p = r'\(designation\s*,?\s*NAME OF FIRM\s* \)'
with pdfplumber.open("test_direct.pdf") as pdf:
    for i, page in enumerate(pdf.pages):
        text = page.extract_text()
        if not text: continue
        match = re.search(p, text, re.IGNORECASE)
        if match:
            print(f"MATCH FOUND ON PAGE {i+1}: '{match.group(0)}'")
