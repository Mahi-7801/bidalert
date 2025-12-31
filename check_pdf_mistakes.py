
import pdfplumber
import re
import os

def analyze_pdf_mistakes(file_path):
    print(f"Analyzing PDF: {file_path}")
    if not os.path.exists(file_path):
        print("Error: File not found.")
        return

    placeholders_to_check = [
        r'\(name of work\)',
        r'\(NAME OF WORK\)',
        r'\(name of work \)',
        r'\(NAME OF WORK \)',
        r'\(no\) months',
        r'XXXX',
        r'\(Amount\)',
        r'\(val\)',
        r'\[date\]',
        r'\(designation\s*,?\s*NAME OF FIRM\s* \)',
        r'\(NAME OF FIRM \)',
        r'\[address\]',
        r'\[reference\]',
        r'\[amount in figures and words\]',
        r'\[Name of Client\]',
        r'\[Name of Consultants\]',
        r'Selection of Project Management Consultancy \(PMC\) for Construction of software' # Check for double "Construction of software"
    ]

    mistakes = []
    
    with pdfplumber.open(file_path) as pdf:
        full_text = ""
        for i, page in enumerate(pdf.pages):
            text = page.extract_text()
            if not text:
                continue
            full_text += text + "\n"
            
            # Check for placeholders on this page
            for p in placeholders_to_check:
                if re.search(p, text, re.IGNORECASE):
                    mistakes.append(f"Page {i+1}: Found unreplaced placeholder matching '{p}'")

        # Check for Section 6 duplication/issues
        sec6_count = len(re.findall(r'SECTION 6: STANDARD FORM OF CONTRACT', full_text, re.IGNORECASE))
        if sec6_count > 3:
            mistakes.append(f"Structure: 'SECTION 6' appears {sec6_count} times. Possible duplication.")

        # Check for potentially missed form data
        if "fdfdsfdsf" in full_text: # From the user's previous screenshot text
            mistakes.append("Data: Found placeholder-like text 'fdfdsfdsf' in Technical Qualification.")

    if not mistakes:
        print("No obvious mistakes found in the extracted text.")
    else:
        print(f"Found {len(mistakes)} potential mistakes:")
        for m in mistakes:
            print(f"- {m}")

    # Print a snippet of the first few 2000 chars to see headers
    print("\n--- Content Snippet (First 500 chars) ---")
    print(full_text[:500])

if __name__ == "__main__":
    analyze_pdf_mistakes(r"c:\Users\USER\Downloads\TenderEase\TenderEase\bid-scribe-forge-main\RFP_software_BID-2025-864881 (1).pdf")
