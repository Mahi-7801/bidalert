from pdf_generator_analyzer import generate_rfp_pmc_pdf

# Data matching the Fishing Harbours template
fishing_harbour_data = {
    'nameOfWork': 'Fishing Harbours Phase II and FLCs',
    'department': 'ANDHRA PRADESH MARITIME BOARD',
    'contractDuration': '36',
    'estimatedCost': '1,000 Crores',
    'emdAmount': '1 Crore',
    'bidStartDate': '12/15/2025',
    'bidEndDate': '01/20/2026',
}

def main():
    print("Generating Professional RFP PMC Document...")
    output_path = 'GOP_Maritime_Board_RFP_Fishing_Harbours.pdf'
    path = generate_rfp_pmc_pdf(fishing_harbour_data, output_path)
    print(f"✅ Document successfully generated: {path}")

if __name__ == "__main__":
    main()
