
from fpdf import FPDF

pdf = FPDF()
pdf.add_page()
pdf.set_font("Arial", size=12)
pdf.cell(200, 10, txt="GOVERNMENT OF ANDHRA PRADESH", ln=1, align="C")
pdf.cell(200, 10, txt="FIRM REGISTRATION CERTIFICATE", ln=1, align="C")
pdf.cell(200, 10, txt="", ln=1, align="C")
pdf.cell(200, 10, txt="Registration Number: AP-REG-2024-8899", ln=1, align="L")
pdf.cell(200, 10, txt="Name of Firm: Nexus Infra Projects Pvt Ltd", ln=1, align="L")
pdf.cell(200, 10, txt="Organization Type: Private Limited Company", ln=1, align="L")
pdf.cell(200, 10, txt="Date of Issue: 2024-04-01", ln=1, align="L")
pdf.cell(200, 10, txt="Valid Until: 2029-03-31", ln=1, align="L")
pdf.output("test_doc_verify.pdf")
print("Created test_doc_verify.pdf")
