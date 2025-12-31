
from pdf_generator_analyzer import generate_rfp_pmc_pdf
import os

tender_data = {
    "nameOfWork": "software",
    "department": "A P State Seed Certification Authority",
    "bidId": "BID-2025-864881",
    "estimatedCost": "500000000",
    "emdAmount": "25,000.00",
    "state": "Andhra Pradesh",
    "district": "Guntur"
}

output = "test_direct.pdf"
generate_rfp_pmc_pdf(tender_data, output)

from check_pdf_mistakes import analyze_pdf_mistakes
analyze_pdf_mistakes(output)
