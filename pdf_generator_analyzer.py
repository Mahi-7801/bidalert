"""
# RFP Generation Fixed - Character encoding issue resolved
PDF Generator and Analyzer Module for TenderEase
This module handles:
1. PDF Generation from tender form data
2. PDF Analysis and Data Extraction
3. Image processing from PDFs
4. Tabular data extraction
"""

from PyPDF2 import PdfReader
import re
import os
from fpdf import FPDF
from datetime import datetime
import json
import logging

# Make analysis libraries optional to prevent server crashes if missing
try:
    import pdfplumber
except ImportError:
    pdfplumber = None

try:
    from pdf2image import convert_from_path
except ImportError:
    convert_from_path = None

try:
    import pytesseract
except ImportError:
    pytesseract = None

try:
    from PIL import Image
except ImportError:
    Image = None

try:
    import cv2
    import numpy as np
except ImportError:
    cv2 = None
    np = None

class TenderPDFGenerator(FPDF):
    """
    Custom PDF Generator for Tender Documents
    Extends FPDF to create professional tender documents
    """
    
    def __init__(self):
        super().__init__()
        self.set_auto_page_break(auto=True, margin=25)
        self.toc_items = []
        self.section_counter = 0
        self.subsection_counter = 0
        
    def header(self):
        """Enhanced page header with professional styling"""
        if self.page_no() == 1:
            return
        
        # Top decorative line with gradient effect (simulated with multiple lines)
        self.set_draw_color(41, 98, 255)  # Primary blue
        self.set_line_width(0.8)
        self.line(10, 12, 200, 12)
        self.set_draw_color(100, 149, 237)  # Lighter blue
        self.set_line_width(0.3)
        self.line(10, 13, 200, 13)
        
        # Header text
        self.set_font('Arial', 'B', 9)
        self.set_text_color(41, 98, 255)
        self.set_xy(10, 15)
        self.cell(0, 6, 'GOVERNMENT OF ANDHRA PRADESH', 0, 0, 'L')
        self.set_font('Arial', '', 8)
        self.set_text_color(80, 80, 80)
        self.cell(0, 6, 'REQUEST FOR PROPOSAL (RFP)', 0, 1, 'R')
        
        # Reset line width and color
        self.set_line_width(0.2)
        self.set_draw_color(0, 0, 0)
        self.ln(3)
        
    def footer(self):
        """Enhanced page footer with professional styling"""
        self.set_y(-18)
        
        # Decorative line
        self.set_draw_color(41, 98, 255)
        self.set_line_width(0.5)
        self.line(10, 280, 200, 280)
        self.set_draw_color(200, 200, 200)
        self.set_line_width(0.2)
        self.line(10, 281, 200, 281)
        
        # Footer content
        self.set_font('Arial', 'I', 8)
        self.set_text_color(100, 100, 100)
        self.set_y(-12)
        
        # Left: Date
        self.set_x(10)
        self.cell(60, 6, datetime.now().strftime("%d %B %Y"), 0, 0, 'L')
        
        # Center: Page number
        self.set_x(80)
        self.set_font('Arial', 'B', 8)
        self.set_text_color(41, 98, 255)
        self.cell(50, 6, f'Page {self.page_no()}', 0, 0, 'C')
        
        # Right: Confidential notice
        self.set_x(140)
        self.set_font('Arial', 'I', 7)
        self.set_text_color(120, 120, 120)
        self.cell(60, 6, 'Confidential Document', 0, 0, 'R')
        
        # Reset
        self.set_text_color(0, 0, 0)
        self.set_line_width(0.2)
        self.set_draw_color(0, 0, 0)
        
    def clean_text(self, text):
        """Clean text from characters not compatible with Latin-1"""
        if text is None:
            return ""
        if not isinstance(text, str):
            text = str(text)
        
        # Replace common unicode characters with latin-1 equivalents
        replacements = {
            '\u2013': '-', # en-dash
            '\u2014': '--', # em-dash
            '\u2018': "'", # left single quote
            '\u2019': "'", # right single quote
            '\u201c': '"', # left double quote
            '\u201d': '"', # right double quote
            '\u2022': '*', # bullet
            '\u2026': '...', # ellipsis
            '\u20b9': 'Rs.', # Indian Rupee symbol
        }
        for char, replacement in replacements.items():
            text = text.replace(char, replacement)
            
        # Last resort: Replace any remaining non-latin1 with '?'
        return text.encode('latin-1', 'replace').decode('latin-1')

    def add_main_title(self, text):
        """Add a main title with enhanced styling"""
        self.ln(5)
        self.set_font('Arial', 'B', 16)
        self.set_text_color(41, 98, 255)
        self.cell(0, 12, self.clean_text(text), 0, 1, 'C')
        
        # Decorative underline
        self.set_draw_color(41, 98, 255)
        self.set_line_width(0.8)
        center_x = self.w / 2
        line_width = 60
        self.line(center_x - line_width/2, self.get_y(), center_x + line_width/2, self.get_y())
        
        # Reset
        self.set_text_color(0, 0, 0)
        self.set_draw_color(0, 0, 0)
        self.set_line_width(0.2)
        self.ln(8)

    def section(self, text):
        """Add a professional section title with enhanced background"""
        # Only add a new page if we're not on the first page and there's content on current page
        # or if there's not enough space for the section header
        if self.page_no() > 0 and self.get_y() > 50:
            self.add_page()
        elif self.page_no() == 0:
            self.add_page()
            
        self.section_counter += 1
        self.subsection_counter = 0
        
        self.ln(8)
        
        # Section number box
        self.set_fill_color(41, 98, 255)
        self.set_text_color(255, 255, 255)
        self.set_font('Arial', 'B', 14)
        self.rect(10, self.get_y(), 15, 12, 'F')
        self.set_xy(10, self.get_y())
        self.cell(15, 12, str(self.section_counter), 0, 0, 'C')
        
        # Section title with gradient background
        y_pos = self.get_y()
        self.set_fill_color(240, 245, 255)
        self.rect(25, y_pos, 175, 12, 'F')
        
        # Border accent
        self.set_draw_color(41, 98, 255)
        self.set_line_width(0.5)
        self.rect(10, y_pos, 190, 12)
        
        # Section text
        self.set_xy(28, y_pos)
        self.set_text_color(20, 50, 100)
        self.set_font('Arial', 'B', 14)
        self.multi_cell(170, 12, self.clean_text(text), 0, 'L')
        
        # Add to TOC
        self.toc_items.append((f"{self.section_counter}. {text}", self.page_no()))
        
        # Reset
        self.set_text_color(0, 0, 0)
        self.set_draw_color(0, 0, 0)
        self.set_line_width(0.2)
        self.ln(15)

    def subsection(self, text):
        """Add an enhanced subsection title with decorative elements"""
        if self.get_y() > 240:
            self.add_page()
        
        self.subsection_counter += 1
        self.ln(6)
        
        # Decorative left border
        y_pos = self.get_y()
        self.set_fill_color(100, 149, 237)
        self.rect(10, y_pos, 3, 8, 'F')
        
        # Subsection number and title
        self.set_x(15)
        self.set_font('Arial', 'B', 12)
        self.set_text_color(41, 98, 255)
        numbering = f"{self.section_counter}.{self.subsection_counter}" if self.section_counter > 0 else ""
        full_text = f"{numbering} {self.clean_text(text)}" if numbering else self.clean_text(text)
        self.cell(0, 8, full_text, 0, 1)
        
        # Decorative underline
        self.set_draw_color(200, 220, 255)
        self.set_line_width(0.5)
        self.line(15, self.get_y(), 90, self.get_y())
        
        # Reset
        self.set_text_color(0, 0, 0)
        self.set_draw_color(0, 0, 0)
        self.set_line_width(0.2)
        self.ln(5)

    def content(self, text):
        """Add regular multi-line content with improved readability"""
        self.set_font('Arial', '', 10)
        self.set_text_color(40, 40, 40)
        self.multi_cell(0, 6, self.clean_text(text), 0, 'J')  # Justified alignment
        self.set_text_color(0, 0, 0)
        self.ln(2)

    def add_section_title(self, title):
        """Legacy support for add_section_title"""
        self.section(title)

    def add_field(self, label, value):
        """Add a document field with enhanced label and value styling"""
        y_start = self.get_y()
        
        # Label with background
        self.set_fill_color(248, 250, 252)
        self.set_font('Arial', 'B', 10)
        self.set_text_color(60, 60, 60)
        self.cell(65, 7, self.clean_text(label) + ':', 0, 0, 'L', True)
        
        # Value
        self.set_font('Arial', '', 10)
        self.set_text_color(20, 20, 20)
        self.multi_cell(0, 7, self.clean_text(value))
        
        # Subtle separator line
        self.set_draw_color(230, 230, 230)
        self.line(10, self.get_y(), 200, self.get_y())
        self.set_draw_color(0, 0, 0)
        
        self.set_text_color(0, 0, 0)
        self.ln(1)

    def add_table(self, headers, rows, col_widths=None):
        """Add a professional table with alternating row colors"""
        self.ln(3)
        
        if col_widths is None:
            col_width = (self.w - self.l_margin - self.r_margin) / len(headers)
            col_widths = [col_width] * len(headers)
        
        # Table header with gradient effect
        self.set_font('Arial', 'B', 10)
        self.set_fill_color(41, 98, 255)
        self.set_text_color(255, 255, 255)
        self.set_draw_color(41, 98, 255)
        self.set_line_width(0.3)
        
        for i, header in enumerate(headers):
            self.cell(col_widths[i], 10, self.clean_text(header), 1, 0, 'C', True)
        self.ln()
        
        # Reset for rows
        self.set_text_color(40, 40, 40)
        self.set_draw_color(200, 200, 200)
        self.set_line_width(0.2)
        
        # Rows with alternating colors
        self.set_font('Arial', '', 9)
        for row_idx, row in enumerate(rows):
            # Alternating row colors
            if row_idx % 2 == 0:
                self.set_fill_color(250, 252, 255)  # Very light blue
            else:
                self.set_fill_color(255, 255, 255)  # White
            
            max_h = 8
            # Calculate row height
            for i, item in enumerate(row):
                lines = len(self.multi_cell(col_widths[i], 8, self.clean_text(item), split_only=True))
                max_h = max(max_h, lines * 5)
            
            if self.get_y() + max_h > self.page_break_trigger:
                self.add_page()
                # Repeat headers
                self.set_font('Arial', 'B', 10)
                self.set_fill_color(41, 98, 255)
                self.set_text_color(255, 255, 255)
                self.set_draw_color(41, 98, 255)
                for i, header in enumerate(headers):
                    self.cell(col_widths[i], 10, self.clean_text(header), 1, 0, 'C', True)
                self.ln()
                self.set_text_color(40, 40, 40)
                self.set_draw_color(200, 200, 200)
                self.set_font('Arial', '', 9)
                # Reset alternating color
                if row_idx % 2 == 0:
                    self.set_fill_color(250, 252, 255)
                else:
                    self.set_fill_color(255, 255, 255)

            x, y = self.get_x(), self.get_y()
            for i, item in enumerate(row):
                self.rect(x, y, col_widths[i], max_h, 'FD')
                self.set_xy(x + 1, y + 1)  # Small padding
                self.multi_cell(col_widths[i] - 2, 5, self.clean_text(item), 0, 'L')
                x += col_widths[i]
                self.set_xy(x, y)
            self.ln(max_h)
        
        # Reset
        self.set_text_color(0, 0, 0)
        self.set_draw_color(0, 0, 0)
        self.set_line_width(0.2)
        self.ln(3)


def generate_rfp_pmc_pdf(tender_data, output_path='rfp_pmc_document.pdf'):
    """
    Generates a high-quality, comprehensive RFP for PMC document.
    """
    pdf = TenderPDFGenerator()
    
    # 1. Prepare Data and Placeholders
    dept = tender_data.get('department', 'A P STATE HOUSING CORPORATION LIMITED')
    work_name = tender_data.get('nameOfWork', 'Construction of Housing Infrastructure')
    timeline = tender_data.get('contractDuration', '24 Months')
    val = tender_data.get('estimatedCost', 'N/A')
    bid_id = tender_data.get('bidId', 'BID-' + datetime.now().strftime("%Y%m%d"))
    today_str = datetime.now().strftime("%d-%m-%Y")
    dist = tender_data.get('district', 'Visakhapatnam')
    
    # Extract selected forms (DYNAMICALLY)
    # tender_data has keys "form_3A": True
    # We want selected_forms to have "form_3A": True
    selected_forms = {k: v for k, v in tender_data.items() if k.startswith('form_') and v is True}
    print(f"DEBUG: Generator selected_forms: {list(selected_forms.keys())}")

    placeholders = {
        '(name of work)': work_name,
        '(NAME OF WORK)': work_name,
        '(name of work )': work_name,
        '(NAME OF WORK )': work_name,
        '(name of work)': work_name,
        '((name of work))': work_name,
        '(NAME OF FIRM )': dept,
        '((NAME OF FIRM ))': dept,
        '(NAME OF FIRM)': dept,
        '(name of firm )': dept,
        '[Name of Client]': dept,
        '[name of firm]': dept,
        '[Name of Consultants]': '[Selected Consultant Name]',
        '{dept}': dept,
        '${dept}': dept,
        'BID-XXXX': bid_id,
        'Rs. (val)': f"Rs. {val}",
        '(no) months': timeline,
        '() months': timeline,
        '[Location, Date]': f"{dist}, {today_str}",
        '[Location: {{District}}, Date: {{Date}}]': f"{dist}, {today_str}",
        '[Location]': dist,
        '[Date]': today_str,
        '2020': '2024',
        'XXXX': bid_id,
        # Extended placeholders from User Request
        '[sole applicant / JV / Consortium]': tender_data.get('applicantType', 'sole applicant'),
        'sole applicant / JV / Consortium': tender_data.get('applicantType', 'sole applicant'),
        '[with]': tender_data.get('withDetails', ''),
        '[insert a list with full name and address of each JV / Consortium / Consultant]': tender_data.get('jvDetails', ''),
        '[Enter Firm Name]': tender_data.get('firmName', ''),
        '[Enter Address]': tender_data.get('firmAddress', ''),
        '[Enter Amount]': tender_data.get('amountFigures', ''),
        '[Enter Words]': tender_data.get('amountWords', ''),
        '[Enter Total Quote]': tender_data.get('totalQuote', ''),
        '[date]': tender_data.get('bidStartDate', today_str),
        '[name of assignment]': work_name,
        '[amount(s) in words and figures]': f"{tender_data.get('amountWords', '')} ({tender_data.get('amountFigures', '')})",
        '(Amount)': tender_data.get('emdAmount', '25,000.00'),
        '(val)': val,
        '(designation , NAME OF FIRM )': f"Managing Director, {dept}",
        '(designation ,NAME OF FIRM )': f"Managing Director, {dept}",
        '[address]': tender_data.get('firmAddress', 'As per records'),
        '[amount in figures and words]': f"{tender_data.get('amountWords', 'N/A')} ({tender_data.get('amountFigures', 'N/A')})",
        '[amount in figure and words]': f"{tender_data.get('amountWords', 'N/A')} ({tender_data.get('amountFigures', 'N/A')})",
        
        # Double curly brace placeholders for form templates
        '{{District}}': dist,
        '{{Date}}': today_str,
        '{{Department}}': dept,
        '{{Project_Title}}': work_name,
        '{{Experience_Years}}': tender_data.get('experienceYears', '10'),
        '{{Authorized_Signatory}}': tender_data.get('authorizedSignatory', '[Authorized Signatory]'),
        '{{EMD_Amount}}': tender_data.get('emdAmount', '25,000.00'),
        '{{State}}': tender_data.get('state', 'Andhra Pradesh'),
    }

    # 2. Cover Page (Premium Look)
    pdf.add_page()
    pdf.rect(5, 5, 200, 287) # Outer border
    pdf.rect(7, 7, 196, 283) # Inner border
    
    pdf.set_y(50)
    pdf.set_font("Arial", "B", 24)
    pdf.set_text_color(20, 50, 100)
    pdf.cell(0, 15, "REQUEST FOR PROPOSAL", 0, 1, "C")
    pdf.set_font("Arial", "B", 18)
    pdf.cell(0, 12, "(RFP)", 0, 1, "C")
    
    pdf.ln(20)
    pdf.set_font("Arial", "B", 16)
    pdf.set_text_color(0, 0, 0)
    pdf.multi_cell(0, 10, pdf.clean_text(f"Selection of Project Management Consultancy (PMC) for\n{work_name}"), align="C")
    
    pdf.ln(40)
    pdf.set_font("Arial", "B", 14)
    pdf.cell(0, 10, pdf.clean_text(dept), 0, 1, "C")
    pdf.set_font("Arial", "", 12)
    pdf.cell(0, 10, pdf.clean_text(f"Location: {dist}"), 0, 1, "C")
    
    pdf.set_y(230)
    pdf.set_font("Arial", "B", 12)
    pdf.cell(0, 8, pdf.clean_text(f"Bid Identification No: {bid_id}"), 0, 1, "C")
    pdf.cell(0, 8, pdf.clean_text(f"Date of Issue: {today_str}"), 0, 1, "C")


    # 3. Abbreviations Section
    pdf.section("ABBREVIATIONS & DEFINITIONS")
    abbr_data = [
        ["PMC", "Project Management Consultant"],
        ["RFP", "Request for Proposal"],
        ["LOA", "Letter of Award"],
        ["TOR", "Terms of Reference"],
        ["GCC", "General Conditions of Contract"],
        ["SCC", "Special Conditions of Contract"],
        ["EMD", "Earnest Money Deposit"],
        ["BG", "Bank Guarantee"],
        ["NIT", "Notice Inviting Tender"],
        ["ITB", "Instructions to Bidders"],
        ["CV", "Curriculum Vitae"],
        ["EPC", "Engineering, Procurement and Construction"],
        ["JV", "Joint Venture"],
        ["QCBS", "Quality and Cost Based Selection"]
    ]
    pdf.add_table(["Abbreviation", "Meaning"], abbr_data, [40, 150])

    # 4. Load and Parse src/data/txt
    txt_path = os.path.join(os.path.dirname(__file__), 'src', 'data', 'txt')
    if not os.path.exists(txt_path):
        txt_path = 'src/data/txt'
    
    try:
        with open(txt_path, 'r', encoding='utf-8') as f:
            lines = f.readlines()
    except Exception as e:
        pdf.add_page()
        pdf.add_main_title("ERROR: Source content file not found.")
        pdf.output(output_path)
        return output_path

    current_content = []
    is_skipping = False
    
    def apply_placeholders(text):
        for placeholder, value in placeholders.items():
            # Create a regex that is flexible with internal whitespace
            # 1. Escape the placeholder
            # 2. Replace escaped spaces and brackets with flexible whitespace matches
            pattern = re.escape(placeholder)
            pattern = pattern.replace(r'\ ', r'\s*')
            pattern = pattern.replace(r'\(', r'\(\s*')
            pattern = pattern.replace(r'\)', r'\s*\)')
            pattern = pattern.replace(r'\[', r'\[\s*')
            pattern = pattern.replace(r'\]', r'\s*\]')
            pattern = pattern.replace(r'\,', r'\s*,\s*')
            
            text = re.sub(pattern, str(value), text, flags=re.IGNORECASE)
        return text

    def flush_content():
        nonlocal current_content
        if current_content and not is_skipping:
            text = "".join(current_content)
            text = apply_placeholders(text)

            # Split into paragraphs to maintain structure
            paragraphs = text.split('\n\n')
            for para in paragraphs:
                if para.strip():
                    pdf.content(para.strip())
                    pdf.ln(2)
                    
        current_content = []

    # Helper to check if a line looks like a header (for TOC detection)
    def is_header_line(text):
        t = text.strip().upper()
        # Specific check for contract sections in TOC
        if any(x in t for x in ['FORM OF CONTRACT', 'GENERAL CONDITIONS OF CONTRACT', 'SPECIAL CONDITIONS OF CONTRACT']):
            return True
            
        return (t.startswith('SECTION') or 
                t.startswith('FORM') or 
                'DATA SHEET' in t or 
                'NOTICE INVITING' in t or 
                'CONTENTS' in t or 
                'DISCLAIMER' in t or
                t == 'STANDARD FORMS')

    i = 0
    num_lines = len(lines)
    
    # Track which forms have already been added to prevent duplicates
    added_forms = set()
    
    while i < num_lines:
        line = lines[i]
        clean_line = line.strip()
        i += 1
        
        # Skip empty lines if we have no content
        if not clean_line and not current_content:
            continue

        # 1. Improved Page Number Filtering
        # Matches "Page 1", "Page 1 2025-12-25", etc.
        if re.match(r'^Page\s*\d+.*$', clean_line, re.IGNORECASE):
            continue
        
        # Detection of main sections and headers
        # REQUIRE a colon for sections to distinguish from list items like "Section 1"
        is_section = re.match(r'^SECTION[\-\‐\—\–\s]*[^:]+:.*$', clean_line, re.IGNORECASE)
        # Modified Form regex to strictly match FORM followed by Number (e.g., FORM 3A)
        # and NOT match "Form of Contract"
        is_form_match = re.match(r'^(FORM\s*\d+[A-Z]*)', clean_line, re.IGNORECASE)
        
        is_disclaimer = "DISCLAIMER" in clean_line.upper() and len(clean_line) < 25
        is_toc = "CONTENTS" in clean_line.upper() and len(clean_line) < 20
        is_data_sheet = "DATA SHEET" in clean_line.upper() and len(clean_line) < 25
        is_nit = "NOTICE INVITING RFP" in clean_line.upper() and len(clean_line) < 100

        # Check if it is a header
        if is_section or is_form_match or is_disclaimer or is_toc or is_data_sheet or is_nit:

            # IMMEDIATE FILTERING: If it's a form, check if it's selected.
            # This prevents unselected forms from appearing in TOC lists or as headers.
            if is_form_match:
                # Normalize key to match Draft.tsx format: "FORM 3A" -> "form_3A"
                raw_id = is_form_match.group(1).upper().strip() # e.g. "FORM 3A"
                normalized_id = re.sub(r'FORM\s+', 'form_', raw_id, flags=re.IGNORECASE)
                normalized_id = re.sub(r'\s+', '', normalized_id) # remove internal spaces
                
                # Check if this specific form is selected
                if not selected_forms.get(normalized_id, False):
                    # NOT Selected -> SKIP strictly
                    is_skipping = True
                    continue
                else:
                    # Selected -> Proceed to render (or check TOC)
                    is_skipping = False

            
            # LOOKAHEAD: Check if this is likely a TOC entry
            # If the NEXT significant line is ALSO a header, this is probably just a list (TOC)
            is_toc_entry = False
            peek_idx = i # i is already next line
            while peek_idx < num_lines:
                peek_line = lines[peek_idx].strip()
                if not peek_line:
                    peek_idx += 1
                    continue
                # If next line is a header, then CURRENT line is merely a TOC list item
                if is_header_line(peek_line):
                    is_toc_entry = True
                break
            
            if is_toc_entry:
                # Treat as regular content, don't flush or create section
                current_content.append(line)
                continue

            # It's a REAL section/header
            flush_content()
            
            clean_line = apply_placeholders(clean_line) # Apply to headers too

            if is_form_match:
                # We already checked selection above, so we know it's True here
                
                # Extract form ID first
                form_id = is_form_match.group(1).upper().strip()
                
                # Check if this form has already been added
                if form_id in added_forms:
                    # This form was already added, skip it entirely
                    is_skipping = True
                    continue
                
                # Mark this form as added
                added_forms.add(form_id)
                
                pdf.subsection(clean_line)
                
                # Add form template content based on form type
                
                # Form templates dictionary - matching frontend formTemplates.ts
                form_templates = {
                    'FORM 3A': """FORM 3A: Declaration
[Location: {{District}}, Date: {{Date}}]

To: {{Department}}

Subject: Selection of Project Management Consultants (PMC) for Construction of {{Project_Title}}.
Reference: RFP dated {{Date}}, for selection of PMC for the aforesaid project.

Dear Sir,
With reference to your RFP document dated {{Date}}, we, having examined all relevant documents and understood their contents, hereby submit our Pre-Qualification Proposal for selection as Project Management Consultant for the aforesaid project. The Proposal is unconditional and unqualified.

We are submitting our Proposal as [sole applicant / JV / Consortium] [with] [insert a list with full name and address of each JV / Consortium / Consultant].

We declare that:
- We have examined and have no reservations to the RFP, including any Addendum.
- We do not have any conflict of interest in accordance with the terms of RFP.
- We have not engaged in any corrupt, fraudulent, coercive, undesirable or restrictive practice.

Yours sincerely,
Authorized Signature: {{Authorized_Signatory}}
Name of Firm: [Enter Firm Name]
Address: [Enter Address]""",
                    
                    'FORM 3B': """FORM 3B: Format for Responsiveness of Proposal (Eligible Projects)
Project Specific Experience (Minimum {{Experience_Years}} Years Required)

[Provide information on each assignment for which your firm was legally contracted either individually or as a major company within a JV.]

Assignment Name: [Enter Assignment Name]
Project Cost (Approx. value in INR Cr): [Enter Cost]
Location / Country: [Enter Location]
Name of Client: {{Department}}
Address of Client: [Enter Client Address]
Start Date (Month / Year): [Enter Start Date]
Completion Date (Month / Year): [Enter Completion Date]

Narrative Description of Project:
[Enter Narrative Description]

Description of actual services provided by your staff within the assignment:
[Enter Description of Services]

Firm's Name: [Enter Firm Name]
Authorized Signature: {{Authorized_Signatory}}""",
                    
                    'FORM 3C': """FORM 3C: Experience of the Firm
Summary of similar Project Management Consultancy (PMC) assignments successfully completed in the last 7 years:

S.No | Name of Project | Name of Client | Cost of Assignment (Cr) | Period of Project
-----|-----------------|----------------|-------------------------|-------------------
1.   | [Assignment A]  | [Client A]     | [Value]                 | [Dates]
2.   | [Assignment B]  | [Client B]     | [Value]                 | [Dates]
3.   | [Assignment C]  | [Client C]     | [Value]                 | [Dates]

Note: Bidders must attach Completion Certificates / Work Orders for the projects listed above for technical qualification.""",
                    
                    'FORM 3D': """FORM 3D: Format of Joint Bidding Agreement (for JV / Consortium)
(To be executed on stamp paper of appropriate value)

THIS JOINT BIDDING AGREEMENT is entered into on this the [Enter Day] day of [Enter Month], 2025.

AMONGST:
1. [First Part Name] having registered office at [Address]
2. [Second Part Name] having registered office at [Address]
3. [Third Part Name] having registered office at [Address]

WHEREAS, {{Department}} (the "Authority") has invited proposals for "Construction of {{Project_Title}}" (the "Consultancy").

NOW IT IS HEREBY AGREED as follows:
1. Consortium: The Parties irrevocably constitute a consortium for Participating in the selection process.
2. Covenants: The Parties undertake to perform all obligations as the Consultant in terms of the Contract.
3. Role of Parties: Party of the First Part shall be the Member in Charge.
4. Liability: The Parties shall be jointly and severally responsible for all obligations.

IN WITNESS WHEREOF THE PARTIES HAVE EXECUTED THIS AGREEMENT:
- SIGNED FOR FIRST PART: [Signature]
- SIGNED FOR SECOND PART: [Signature]
- SIGNED FOR THIRD PART: [Signature]""",
                    
                    'FORM 3E': """FORM 3E: Description of Approach, Methodology and Work Plan

Technical Approach and Methodology:
[Provide a detailed description of the approach to be used for {{Project_Title}}, specifically focusing on design validation, quality assurance, and project management tools.]

Organization and Staffing:
[Describe the proposed team structure and how the multidisciplinary team will interact with {{Department}}.]

Mobilization Strategy:
[Describe the timeline and process for mobilizing key personnel to the project site in the state of {{State}}.]""",
                    
                    'FORM 3F': """FORM 3F: Format of Power of Attorney for Lead Member of JV / Consortium

Whereas {{Department}} (the "Authority") has invited proposals for "{{Project_Title}}".

We, [Party 1], [Party 2], and [Party 3] (the "Principals") irrevocably designate M/s [Lead Member Name] as the Member In-charge and Attorney for the Consortium.

The Attorney is authorized to conduct all business for and on behalf of the Consortium during the bidding process and performance of services.

For [Party 1]: [Signature]
For [Party 2]: [Signature]
For [Party 3]: [Signature]
(To be signed by all Members of the Consortium)""",
                    
                    'FORM 3G': """FORM 3G: Format of Bank Guarantee for Bid Security (EMD)

BG No: [Enter BG No] Date: {{Date}}

In consideration of {{Department}} (the "Authority") having agreed to receive the proposal of [Name of Company] for selection as PMC for "{{Project_Title}}", we [Name of Bank] having registered office at [Enter Address] irrevocably and unconditionally guarantee the due fulfillment of terms and conditions of the RFP.

We undertake to pay to the Authority an amount of Rs. {{EMD_Amount}} as our primary obligation without any demur, if the Bidder shall fail to fulfill any terms and conditions of the RFP.

This Guarantee shall be valid for 180 days from the Proposal Due Date.

Signed and Delivered by [Name of Bank]:
By the hand of Mr/Ms [Enter Name], Authorised Official.""",
                    
                    'FORM 3H': """FORM 3H: Team Composition and Task Assignments
(Core Team for {{Project_Title}})

S.No | Position | Name of Staff | Firm | Qualification | Experience (Yrs) | Specific Task
-----|----------|---------------|------|---------------|------------------|---------------
1.   | Project Lead| [Name]      | [Firm]| [M.Tech/Ph.D] | [15+]            | [Overall Mgmt]
2.   | Structural Sp| [Name]     | [Firm]| [M.Tech Struct]| [10+]            | [Design Review]
3.   | Quality Sp  | [Name]      | [Firm]| [B.E/M.Tech]  | [12+]            | [QS/QA Review]
4.   | Procurement | [Name]      | [Firm]| [MBA/B.E]     | [10+]            | [Tendering Support]

Note: Attach CVs for all proposed key personnel in the next section.""",
                    
                    'FORM 3I': """FORM 3I: Comments and Suggestions on TOR and Facilities
To be submitted before the Pre-proposal conference.

A: On the Terms of Reference (TOR)
1. [Clause No, Page No]: [Enter Comment]
2. [Clause No, Page No]: [Enter Comment]

B: On Data, Services, and Facilities provided by Client
1. [Clause No, Page No]: [Enter Comment]
2. [Clause No, Page No]: [Enter Comment]

C: General Comments
1. [Clause No, Page No]: [Enter Comment]""",
                    
                    'FORM 3J': """FORM 3J: Description of Approach, Methodology and Work Plan
(Maximum 40 single-sided A4 sheets)

1. Technical Approach and Methodology:
[Explain understanding of the assignment, challenges anticipated, and proposed approaches.]

2. Work Plan:
[Describe overall work plan, mobilization details, and key deliverables.]

3. Organization and Staffing:
[Discuss team structure, roles, and responsibilities of the integrated team.]""",
                    
                    'FORM 3K': """FORM 3K: Team Composition and Task Assignments

Name of Staff | Firm | Qualification | Experience | Expertise | Position | Task
--------------| ------| ---------------| ------------| -----------| ----------| ------
[Core Team]   | [Firm] | [Qual.]       | [Exp.]      | [Expertise] | [Position] | [Task]
              | [Firm] | [Qual.]       | [Exp.]      | [Expertise] | [Position] | [Task]
[Support]     | [Firm] | [Qual.]       | [Exp.]      | [Expertise] | [Position] | [Task]
              | [Firm] | [Qual.]       | [Exp.]      | [Expertise] | [Position] | [Task]""",
                    
                    'FORM 3L': """FORM 3L: Curriculum Vitae (CV) for Proposed Staff
(Limit: 4 pages per CV plus 1 page summary)

1. Proposed Position: [Enter Position]
2. Name of Firm: [Name of firm proposing]
3. Name of Staff: [Enter Staff Name]
4. Date of Birth: [Enter Date]      Nationality: [Enter Nationality]
5. Education: [Enter Education Details]
6. Membership of Professional Organizations: [Enter Membership Details]
7. Employment Record: [Starting with present position]
8. Detailed Tasks Assigned: [Enter Task Details]

Certification:
I, the undersigned, certify that this CV correctly describes me, my qualifications, and my experience.

[Signature of Staff Member]    [Signature of Auth. Rep]
Date: [Enter Date]              Date: [Enter Date]""",
                    
                    'FORM 3M': """FORM 3M: FORMAT FOR AFFIDAVIT
(On Non-Judicial stamp paper of Rs 100/-)

I, the undersigned, certify that all statements made in the RFP are true and correct.
Our firm M/s [Enter Firm Name] has not abandoned any work in India or abroad, nor have contracts been terminated for reasons attributed to us during the last 5 years.

We authorize {{Department}} to verify any information provided.

Signed by Authorized Signatory: {{Authorized_Signatory}}
Designation: [Enter Designation]
Date: {{Date}}""",
                    
                    'FORM 3N': """FORM 3N: FORMAT FOR PROJECT UNDERTAKING
(To be signed by Lead Member)

Ref: [Enter Ref No] Date: {{Date}}

To: {{Department}}

Sub: SELECTION OF PMC FOR {{Project_Title}}.

We have read and understood the RFP Document. We hereby represent and confirm that our bid/proposal is unconditional in all respects.

We are not barred by Govt. of India, Govt. of Andhra Pradesh, or any state govt. from participating in similar projects.

Signed by Authorized Signatory: {{Authorized_Signatory}}
Name of Applicant: [Enter Name]""",
                    
                    'FORM 3O': """FORM 3O: FORMAT FOR ANTI-COLLUSION UNDERTAKING

Anti-Collusion Certificate

We hereby certify and confirm that in the preparation and submission of this RFP, we have not acted in concert or in collusion with any other Applicant or person and have not done anything regarded as anti-competitive.

We further confirm that we have not offered any illegal gratification in cash or kind to any person in connection with this RFP.

Signed by Authorized Signatory: {{Authorized_Signatory}}
Name of Applicant: [Enter Name]
Date: {{Date}}""",
                    
                    'FORM 3P': """FORM 3P: STATEMENT OF LEGAL CAPACITY
(On Letterhead of the Applicant)

To: {{Department}}

Sub: SELECTION OF PMC FOR {{Project_Title}}.

I/We hereby confirm that we satisfy the terms and conditions laid down in the RFP document.
I/We have agreed that [Applicant Name] will act as the Lead Member.
I/We have agreed that [Name] will act as our Authorized Representative.

Yours faithfully,
(Signature, Name, Designation)
For and on behalf of: [Enter Name]""",
                    
                    'FORM 3Q': """FORM 3Q: DETAILS OF CONSORTIUM MEMBERS / SUB-CONSULTANTS

1. Details of the Firm:
- Name: [Enter Firm Name]
- Address: [Enter Firm Address]
- Fields of Expertise: [Enter Expertise]

2. Services Proposed to be Provided: [Enter Services]

3. Lead Person:
- Name: [Enter Name]       Designation: [Enter Designation]

4. Previous Experience Details:
[List relevant projects, locations, scope, and duration]""",
                    
                    'FORM 4A': """FORM 4A: Financial Proposal Submission Form
[Location, Date]

To: {{Department}}

Subject: Financial Proposal for selection as PMC for {{Project_Title}}.

Dear Sir,
We, the undersigned, offer to provide the services for {{Project_Title}} in accordance with your RFP. Our Financial Proposal is for the sum of [Amount in words and figures] inclusive of all Taxes, exclusive of GST.

Our Financial Proposal shall be binding upon us subject to modifications resulting from Contract negotiations.

Yours sincerely,
Authorized Signature: {{Authorized_Signatory}}""",
                    
                    'FORM 4B': """FORM 4B: Summary of Costs (Financial Proposal)
(All amounts in INR)

Sl.No. | Item | Amount in Figures (Rs.) | Amount in Words
-------| ------| ------------------------| ----------------
1.     | **Total Base Lump-sum Fee** (For 4 Nos and 6 Nos Projects) | [Enter Amount] | [Enter Words]
2.     | **Variable Add-on Fee (Per Project)** | --- | ---
(i)    | Project Type A (> Rs. 400 Crs) | [Enter Amount] | [Enter Words]
(ii)   | Project Type B (> Rs. 25 Crs) | [Enter Amount] | [Enter Words]
(iii)  | Large Project (> Rs. 500 Crs) | [Enter Amount] | [Enter Words]

**Total Financial Quote (Base + Add-ons as per trigger)**: [Enter Total Quote]

Note:
1. Base Fee covers: Team mobilization, PMO, reporting, DPR vetting, tendering support, construction supervision, quality monitoring, and DLP supervision.
2. Variable Add-on Fee: Triggered when additional projects beyond base scope are assigned.
3. Bid Parameter: Evaluation will be done on QCBS (80:20) on the Base Fee only.

**Distribution of Fee Mechanism:**
- Stage I (Pre-Construction): 10% (Milestone: 40% Bidding Docs, 40% Signing, 20% Clearances)
- Stage II (Construction Supervision): 80% (Proportionate to financial progress of works)
- Stage III (Post-Construction / DLP): 10% (Equally distributed month-wise)

Authorized Signature: {{Authorized_Signatory}}
Name of Firm: [Enter Firm Name]""",
                }
                
                # Add form template content
                if form_id in form_templates:
                    pdf.ln(5)
                    # Apply placeholders to form template content
                    template_content = apply_placeholders(form_templates[form_id])
                    pdf.content(template_content)
                    pdf.ln(10)
                else:
                    # Generic template for unknown forms
                    pdf.ln(5)
                    pdf.content(f"[This section should contain the details for {form_id}. Please refer to the RFP document for specific requirements and format.]")
                    pdf.ln(10)
                
                # IMPORTANT: Skip the original form content from the text file
                # to prevent duplicates. The form content will continue until
                # the next section/form heading is encountered.
                is_skipping = True
                continue
            
            # Sections and other headers reset skipping
            is_skipping = False
            
            if is_section:
                pdf.section(clean_line)
            elif is_data_sheet or is_nit:
                pdf.subsection(clean_line)
            else:
                pdf.add_main_title(clean_line)
            continue
            
        if not is_skipping:
            current_content.append(line)
        
        # Periodic flush to handle page flow
        if len(current_content) > 25: 
            flush_content()

    flush_content()

    # 4.5 Vendor Details & Checklist
    pdf.section("VENDOR DETAILS & DOCUMENT CHECKLIST")
    
    # Vendor Details Table
    pdf.subsection("Vendor Information")
    vendor_info = [
        ["Vendor Type", tender_data.get('vendorType', 'N/A')],
        ["Organization Type", tender_data.get('organizationType', 'N/A')],
        ["Community Category", tender_data.get('communityCategory', 'N/A')],
        ["Technical Qualification", tender_data.get('qualificationCriteria', 'As per norms')],
        ["Average Turnover", tender_data.get('averageTurnover', 'As specified')],
        ["Payment Terms", tender_data.get('paymentTerms', 'Milestone based')],
    ]
    pdf.add_table(["Parameter", "Details"], vendor_info, [80, 110])
    
    pdf.ln(10)
    
    # Document Checklist
    pdf.subsection("Submitted Documents Checklist")
    
    documents = [
        ("Labour License", tender_data.get('labour_license', False)),
        ("Firm Registration", tender_data.get('firm_registration', False)),
        ("ISO Certification", tender_data.get('iso_certification', False)),
        ("Empanelment Certificate", tender_data.get('empanelment_certificate', False)),
        ("Turnover Certificate", tender_data.get('turnover_certificate', False)),
        ("ITR Document", tender_data.get('itr', False)),
        ("EMD Receipt", tender_data.get('emd', False)),
        ("Cancelled Cheque", tender_data.get('cancelled_cheque', False)),
        ("Authorization Letter", tender_data.get('authorization_letter', False)),
        ("Power of Attorney", tender_data.get('power_of_attorney', False)),
        ("Aadhaar Card", tender_data.get('aadhaar_card', False)),
        ("PAN Card", tender_data.get('pan_card', False)),
        ("Price Quotation / Financial Bid", tender_data.get('quotation_bid', False)),
        ("TDS Certificate", tender_data.get('tds_cert', False)),
        ("Other Technical Docs", tender_data.get('other_technical_doc', False)),
        ("Other Supporting Docs", tender_data.get('other_supporting_docs', False)),
    ]
    
    doc_rows = []
    for name, submitted in documents:
        status = "YES (Submitted)" if submitted else "NO"
        doc_rows.append([name, status])
        
    pdf.add_table(["Document Name", "Status"], doc_rows, [140, 50])

    # 5. Dynamic TOC Generation (at end)
    # Note: Traditional FPDF doesn't allow easy insertion at start, 
    # but we can print TOC at the end or use a more complex method.
    # 5. Summary Section (Dynamic TOC)
    # We use a custom title instead of pdf.section to avoid self-referencing in TOC
    pdf.add_page()
    pdf.add_main_title("DOCUMENT SUMMARY & NAVIGATION")
    pdf.ln(5)
    pdf.set_font("Arial", "", 10)
    
    seen_titles = set()
    for title, pg in pdf.toc_items:
        clean_title = pdf.clean_text(title)
        if clean_title.upper() in seen_titles: continue
        seen_titles.add(clean_title.upper())
        
        pdf.cell(160, 8, clean_title, 0, 0)
        pdf.cell(0, 8, f"Page {pg}", 0, 1, "R")
        pdf.line(10, pdf.get_y(), 200, pdf.get_y())

    # 6. Final Signature Section
    pdf.section("AUTHORIZATION & EXECUTION")
    pdf.ln(10)
    pdf.set_font("Arial", "B", 12)
    pdf.cell(100, 10, f"For {dept}", 0, 0)
    pdf.cell(0, 10, "For the Consultant", 0, 1, "R")
    pdf.ln(30)
    pdf.set_font("Arial", "", 10)
    pdf.cell(100, 8, "________________________", 0, 0)
    pdf.cell(0, 8, "________________________", 0, 1, "R")
    pdf.cell(100, 8, "(Signature with Seal)", 0, 0)
    pdf.cell(0, 8, "(Signature with Seal)", 0, 1, "R")

    pdf.output(output_path)
    return output_path


def generate_tender_pdf(tender_data, output_path='tender_document.pdf'):
    """
    Generate a comprehensive tender PDF from form data
    """
    pdf = TenderPDFGenerator()
    pdf.add_page()
    
    pdf.add_section_title('BASIC TENDER IDENTIFICATION')
    pdf.add_field('Name of the Work', tender_data.get('nameOfWork'))
    pdf.add_field('Tender Category', tender_data.get('tenderCategory'))
    pdf.add_field('Department / Organisation', tender_data.get('department'))
    pdf.add_field('Project Type', tender_data.get('projectType'))
    pdf.add_field('Bid to RA Enabled', tender_data.get('bidToRA'))
    pdf.ln(5)
    
    pdf.add_section_title('BID DETAILS')
    pdf.add_field('Generated Bid ID', tender_data.get('bidId'))
    pdf.add_field('Bid Start Date', tender_data.get('bidStartDate'))
    pdf.add_field('Bid End Date', tender_data.get('bidEndDate'))
    pdf.add_field('Pre-Bid Meeting', tender_data.get('preBidMeeting'))
    pdf.add_field('EMD Mode', tender_data.get('emdMode'))
    pdf.ln(5)
    
    pdf.add_section_title('LOCATION DETAILS')
    pdf.add_field('State', tender_data.get('state'))
    pdf.add_field('District', tender_data.get('district'))
    pdf.add_field('Mandal / Taluka', tender_data.get('mandal'))
    pdf.add_field('City / Specific Area', tender_data.get('city'))
    pdf.ln(5)
    
    pdf.add_section_title('BUDGET DETAILS')
    pdf.add_field('Estimated Cost', f"Rs. {tender_data.get('estimatedCost', 'N/A')}")
    pdf.add_field('EMD Amount', f"Rs. {tender_data.get('emdAmount', 'N/A')}")
    pdf.add_field('Contract Duration', tender_data.get('contractDuration'))
    pdf.ln(5)
    
    pdf.add_section_title('DECLARATION')
    pdf.set_font('Arial', '', 9)
    pdf.multi_cell(0, 6, pdf.clean_text("""
I/We hereby declare that all the information provided in this tender document is true and correct to the best of my/our knowledge and belief.

Date: __________________
Place: __________________
Signature: __________________
    """))
    
    pdf.output(output_path)
    return output_path

class PDFAnalyzer:
    """
    PDF Analysis and Data Extraction Class
    """
    def __init__(self, pdf_path):
        self.pdf_path = pdf_path
        self.text_content = ""
        
    def extract_text(self):
        try:
            reader = PdfReader(self.pdf_path)
            text = ""
            for page in reader.pages:
                text += page.extract_text() + "\n"
            self.text_content = text
            return text
        except: return ""

    def extract_text_advanced(self):
        try:
            text = ""
            with pdfplumber.open(self.pdf_path) as pdf:
                for page in pdf.pages:
                    text += page.extract_text() + "\n"
            self.text_content = text
            return text
        except: return self.extract_text()
    
    def extract_text_ocr(self):
        """Extract text from PDF using OCR and OpenCV pre-processing"""
        try:
            # Convert PDF pages to images
            images = convert_from_path(self.pdf_path)
            ocr_text = ""
            
            for img in images:
                # Convert PIL image to CV2 format
                open_cv_image = np.array(img.convert('RGB'))
                # Convert RGB to BGR for OpenCV
                image = cv2.cvtColor(open_cv_image, cv2.COLOR_RGB2BGR)
                
                # 1. Grayscale
                gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
                
                # 2. Denoising
                denoised = cv2.fastNlMeansDenoising(gray, None, 10, 7, 21)
                
                # 3. Thresholding (Adaptive)
                thresh = cv2.adaptiveThreshold(denoised, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 11, 2)
                
                # Use Tesseract to extract text
                text = pytesseract.image_to_string(thresh)
                ocr_text += text + "\n"
                
            return ocr_text
        except Exception as e:
            print(f"❌ OCR Extraction Error: {e}")
            return ""

    def analyze_complete(self):
        # Try standard extraction first
        text = self.extract_text_advanced()
        
        # If text is too short, it might be a scanned PDF, try OCR
        if len(text.strip()) < 50:
            print("🔍 Standard extraction returned sparse text, attempting OCR...")
            text = self.extract_text_ocr()
            
        results = {
            'text': text,
            'page_count': len(PdfReader(self.pdf_path).pages) if os.path.exists(self.pdf_path) else 0,
            'is_ocr': len(text.strip()) > 50 and len(self.extract_text_advanced().strip()) < 50
        }
        return results

def analyze_pdf(pdf_path):
    analyzer = PDFAnalyzer(pdf_path)
    return analyzer.analyze_complete()
