
import os
import re
import pdfplumber
from typing import Dict, List, Any

class PDFValidator:
    """
    Validates that a generated PDF contains exactly the forms that were selected.
    """
    
    FORM_PATTERNS = {
        "form_3A": [r"FORM\s*3A"],
        "form_3B": [r"FORM\s*3B"],
        "form_3C": [r"FORM\s*3C"],
        "form_3D": [r"FORM\s*3D"],
        "form_3E": [r"FORM\s*3E"],
        "form_3F": [r"FORM\s*3F"],
        "form_3G": [r"FORM\s*3G"],
        "form_3H": [r"FORM\s*3H"],
        "form_3I": [r"FORM\s*3I"],
        "form_3J": [r"FORM\s*3J"],
        "form_3K": [r"FORM\s*3K"],
        "form_3L": [r"FORM\s*3L"],
        "form_3M": [r"FORM\s*3M"],
        "form_3N": [r"FORM\s*3N"],
        "form_3O": [r"FORM\s*3O"],
        "form_3P": [r"FORM\s*3P"],
        "form_3Q": [r"FORM\s*3Q"],
        "form_4A": [r"FORM\s*4A"],
        "form_4B": [r"FORM\s*4B"],
    }

    def validate_forms(self, pdf_path: str, tender_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Scans values in tender_data checks if form_XX keys are True.
        Then scans PDF to see if corresponding headers exist.
        """
        
        # 1. Identify which forms SHOULD be there
        selected_forms = []
        for key, value in tender_data.items():
            if key.startswith("form_") and value is True:
                if key in self.FORM_PATTERNS:
                    selected_forms.append(key)

        print(f"   [Validator] Expecting forms: {selected_forms}")

        # 2. Scan PDF content
        found_forms = set()
        full_text = ""
        
        try:
            with pdfplumber.open(pdf_path) as pdf:
                for page in pdf.pages:
                    text = page.extract_text() or ""
                    full_text += text + "\n"
        except Exception as e:
            return {"error": f"Failed to read PDF: {str(e)}"}

        # 3. specific checks
        for form_key, patterns in self.FORM_PATTERNS.items():
            # Check if ANY of the patterns match
            is_present = False
            for pattern in patterns:
                if re.search(pattern, full_text, re.IGNORECASE):
                    is_present = True
                    break
            
            if is_present:
                found_forms.add(form_key)

        # 4. Compare
        missing = []
        unexpected = []
        correct = []

        # Check for missing
        for form in selected_forms:
            if form in found_forms:
                correct.append(form)
            else:
                missing.append(form)

        # Check for unexpected (only checking those we know about)
        for form in found_forms:
            if form not in selected_forms:
                unexpected.append(form)

        return {
            "status": "valid" if not missing and not unexpected else "warning",
            "missing": missing,
            "unexpected": unexpected,
            "correct": correct,
            "total_selected": len(selected_forms),
            "total_found": len(found_forms)
        }
