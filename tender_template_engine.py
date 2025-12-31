from datetime import datetime

def generate_pmc_rfp(data):
    """
    Generates a professional PMC RFP document based on the specific structure
    provided in the user request.
    """
    project_title = data.get('projectTitle', '[NAME OF WORK]')
    department = data.get('department', '[NAME OF FIRM]')
    budget = data.get('budget', 'TBD')
    timeline = data.get('timeline', '[NOS]')
    tech_reqs = data.get('technicalRequirements', '')
    add_details = data.get('additionalDetails', '')
    
    date_str = datetime.now().strftime("%d %B, %Y")
    year = datetime.now().year
    tender_number = f"RFP/{department[:3].upper()}/{year}/PMC/{str(int(datetime.now().timestamp()))[-4:]}"

    return f"""
{date_str}

REQUEST FOR PROPOSAL (RFP)
Project Management Consultancy (PMC) for Construction of {project_title}

═══════════════════════════════════════════════════════════════════════════════════
                                  DISCLAIMER
═══════════════════════════════════════════════════════════════════════════════════

The information contained in this Request for Proposal document (“RFP”) or subsequently provided to Applicants, whether verbally or in documentary or any other form by or on behalf of {department} or any of its employees or advisers, is provided to Applicants on the terms and conditions set out in this RFP.

This RFP document is neither an agreement nor an offer by {department} to the prospective Applicants or any other person. The purpose of this RFP is to provide information to the interested parties that may be useful to them in the formulation of their proposal pursuant to this RFP.

{department} does not make any representation or warranty as to the accuracy, reliability or completeness of the information in this RFP document and it is not possible for {department} to consider particular needs of each party who reads or uses this RFP document. This RFP includes statements which reflect various assumptions and assessments arrived at by {department} in relation to the consultancy.

{department} will not have any liability to any prospective Consultancy Company/ Firm/ Consortium or any other person under any laws (including without limitation the law of contract, tort), the principles of equity, restitution or unjust enrichment or otherwise for any loss, expense or damage which may arise from or be incurred or suffered in connection with anything contained in this RFP document.

The Applicant shall bear all its costs associated with or relating to the preparation and submission of its Proposal. {department} reserves the right to accept / reject any or all of proposals submitted in response to this RFP document at any stage without assigning any reasons whatsoever.

═══════════════════════════════════════════════════════════════════════════════════
        NOTICE INVITING RFP for PMC for Construction of {project_title}
═══════════════════════════════════════════════════════════════════════════════════

{department} under Government of Andhra Pradesh invites Request for Proposal (RFP) from interested consultants to enable in discharging its functions related to the Construction of {project_title}.

The RFP document providing the Term of Reference (ToR), pre-qualification criteria, terms and conditions including evaluation criteria and application fee are available on the web site https://tender.apeprocurement.gov.in.

═══════════════════════════════════════════════════════════════════════════════════
                              TABLE OF CONTENTS
═══════════════════════════════════════════════════════════════════════════════════

  DISCLAIMER ........................................................... Page 1
  SECTION 1: LETTER OF INVITATION ...................................... Page 2
  SECTION 2: INSTRUCTIONS TO CONSULTANTS ............................... Page 3
  1.0 INTRODUCTION ..................................................... Page 3
  2.0 CLARIFICATION AND AMENDMENT OF RFP DOCUMENT ...................... Page 4
  3.0 PAYMENT TERMS .................................................... Page 4
  4.0 OWNERSHIP OF DOCUMENT AND COPYRIGHT .............................. Page 5
  5.0 BID SECURITY ..................................................... Page 5
  6.0 ELIGIBILITY OF APPLICANTS ........................................ Page 5
  DATA SHEET ........................................................... Page 7
  SECTION 3: TECHNICAL PROPOSAL - STANDARD FORMS ....................... Page 8
  SECTION 4: FINANCIAL PROPOSAL - STANDARD FORMS ....................... Page 12
  SECTION 5: TERMS OF REFERENCE ........................................ Page 15
  SECTION 6: STANDARD FORM OF CONTRACT ................................. Page 20

═══════════════════════════════════════════════════════════════════════════════════
                        SECTION 1: LETTER OF INVITATION
═══════════════════════════════════════════════════════════════════════════════════

1.1 Background
The {department} invites proposals from experienced and qualified Consultants to provide Project Management Consultancy (PMC) services for a strategic program aimed at the integrated development of {project_title}. The selected PMC will serve as a long-term strategic partner to the {department}, supporting the entire project lifecycle from conceptualization to execution and operationalization.

1.2 Objective
This RFP seeks to engage a PMC for a period of {timeline} months, which may be extended, to enable the {department} to fulfill its functions related to the development of a diverse portfolio of coastal infrastructure. The objective is to secure a consultant with a multidisciplinary team capable of proactively identifying commercially and technically viable projects, structuring them for optimal financial and legal outcomes (EPC or PPP), and overseeing their timely and high-quality execution.

1.3 Selection Process
A firm will be selected under Quality cum Cost Based Selection (QCBS) as described in this RFP.

═══════════════════════════════════════════════════════════════════════════════════
                    SECTION 2: INSTRUCTIONS TO CONSULTANTS
═══════════════════════════════════════════════════════════════════════════════════

1.0 INTRODUCTION
The Client named in the data sheet will select a Consulting Firm / Organization in accordance with the method of selection specified. Applicants are invited to submit Technical and Financial Proposals for the services required for the Assignment. The term "Applicant" refers to a single entity or the group of entities coming together to submit the Proposal.

2.0 CLARIFICATION AND AMENDMENT OF RFP DOCUMENT
Applicants may seek clarification on this RFP document within a week of the date of issue. All clarifications / corrigenda will be published only on the eProcurement website.

3.0 PAYMENT TERMS
The consultant shall be eligible to receive the payment as per the Terms and Conditions specified in Section 6.

4.0 OWNERSHIP OF DOCUMENT AND COPYRIGHT
All the deliverables and study outputs shall remain the property of the Client and shall not be used for any purpose other than that intended under these Terms of Reference.

5.0 BID SECURITY
A Bid Security in the form of a Bank Guarantee/Demand Draft or online payment for the sum of {data.get('emd_amount', 'XXXX')} shall be required. Bids submitted without Bid Security shall be summarily rejected.

6.0 ELIGIBILITY OF APPLICANTS
An Applicant shall not have a conflict of interest. Any Applicant found to have a Conflict of Interest shall be disqualified. The Project Management Consultants cannot bid for EPC/ Construction of the {project_title}.

7.0 ARBITRATION
Any dispute shall be finally settled by arbitration. The seat of arbitration shall be Visakhapatnam, India.

8.0 TERMINATION OF CONTRACT
Client will have the right to terminate the contract by giving 30 (thirty) days written notice.

═══════════════════════════════════════════════════════════════════════════════════
                                  DATA SHEET
═══════════════════════════════════════════════════════════════════════════════════

  1. Name of Client:      {department}
  2. Tender Inviting Auth: Designation, {department}
  3. Project Name:        {project_title}
  4. Method of Selection: Quality cum Cost Based Selection (QCBS)
  5. Weights:             Technical = 0.8, Financial = 0.2
  6. Bid Validity:        180 Days
  7. Estimated Value:     {budget}
  8. Duration:            {timeline} Months
  9. Tender Reference:    {tender_number}

═══════════════════════════════════════════════════════════════════════════════════
                 SECTION 3 & 4: TECHNICAL & FINANCIAL PROPOSAL
═══════════════════════════════════════════════════════════════════════════════════

The following forms are included in this proposal:
{tech_reqs}

═══════════════════════════════════════════════════════════════════════════════════
                               ADDITIONAL DETAILS
═══════════════════════════════════════════════════════════════════════════════════

{add_details}

═══════════════════════════════════════════════════════════════════════════════════
                            END OF RFP DOCUMENT
═══════════════════════════════════════════════════════════════════════════════════
Generated on: {datetime.now().strftime("%d/%m/%Y, %H:%M:%S")}
Reference: {tender_number}
═══════════════════════════════════════════════════════════════════════════════════
"""


def generate_tender_document(data):
    """
    Generates an enhanced tender document based on professional Government 
    standard format structure.
    """
    project_title = data.get('projectTitle', '').upper()
    
    # If it's a PMC project, use the specialized PMC RFP template
    if "PMC" in project_title or "PROJECT MANAGEMENT" in project_title:
        return generate_pmc_rfp(data).strip()
    
    department = data.get('department', '[DEPARTMENT]')
    project_type = data.get('projectType', 'Open Tender')
    budget = data.get('budget', 'TBD')
    timeline = data.get('timeline', 'As per project milestones')
    tech_reqs = data.get('technicalRequirements', '')
    add_details = data.get('additionalDetails', '')
    
    timestamp = datetime.now().strftime("%d/%m/%Y, %I:%M:%S %p")
    year = datetime.now().year
    financial_year = f"{year}-{str(year+1)[2:]}"
    tender_number = f"TDR-{year}-AP-{str(int(datetime.now().timestamp()))[-4:]}"

    template = f"""
╔═══════════════════════════════════════════════════════════════════════════════════╗
║                                                                                   ║
║              GOVERNMENT OF ANDHRA PRADESH                                         ║
║                  NOTICE INVITING TENDER (NIT)                                     ║
║                                                                                   ║
╚═══════════════════════════════════════════════════════════════════════════════════╝

INVITING DEPARTMENT:     {department}
TENDER REFERENCE NUMBER: {tender_number}
DATE OF PUBLICATION:     {datetime.now().strftime("%d/%m/%Y")}
FINANCIAL YEAR:          {financial_year}

╔═══════════════════════════════════════════════════════════════════════════════════╗
║                         TABLE OF CONTENTS                                        ║
╚═══════════════════════════════════════════════════════════════════════════════════╝

  1. INTRODUCTION ........................................... Page 1
  2. SCOPE OF WORK ........................................... Page 2
  3. ELIGIBILITY CRITERIA .................................... Page 3
  4. TECHNICAL SPECIFICATIONS ................................ Page 4
  5. FINANCIAL TERMS ......................................... Page 5
  6. TERMS AND CONDITIONS ..................................... Page 6
  7. ANNEXURES ............................................... Page 7

╔═══════════════════════════════════════════════════════════════════════════════════╗
║                           SECTION 1: INTRODUCTION                                 ║
╚═══════════════════════════════════════════════════════════════════════════════════╝

┌─ 1.1  BACKGROUND ───────────────────────────────────────────────────────────────────┐
│                                                                                    │
│   {department} invites sealed tenders from eligible bidders for "{project_title}".  │
│   The work should be executed as per the specifications and terms & conditions    │
│   mentioned in this document.                                                     │
│                                                                                    │
│   ┌───────────────────────────────────────────────────────────────────────────┐   │
│   │ Project Title:       {project_title or 'N/A'}                                  │   │
│   │ Project Type:        {project_type or 'N/A'}                                   │   │
│   │ Estimated Value:     {budget or 'N/A'}                                         │   │
│   │ Completion Period:   {timeline or 'N/A'}                                       │   │
│   └───────────────────────────────────────────────────────────────────────────┘   │
│                                                                                    │
└────────────────────────────────────────────────────────────────────────────────────┘

╔═══════════════════════════════════════════════════════════════════════════════════╗
║                SECTION 2: SCOPE OF WORK & TECHNICAL REQUIREMENTS                  ║
╚═══════════════════════════════════════════════════════════════════════════════════╝

{tech_reqs}

╔═══════════════════════════════════════════════════════════════════════════════════╗
║                      SECTION 3: ADDITIONAL DETAILS                                ║
╚═══════════════════════════════════════════════════════════════════════════════════╝

{add_details}

╔═══════════════════════════════════════════════════════════════════════════════════╗
║                        ⚠️  IMPORTANT NOTES FOR BIDDERS ⚠️                         ║
╚═══════════════════════════════════════════════════════════════════════════════════╝

  ✓ Read all documents carefully before submitting your bid
  ✓ Ensure all mandatory documents are enclosed in proper format
  ✓ Follow the specified format strictly - deviations may cause rejection
  ✓ Comply with ALL eligibility criteria - any deficiency will disqualify
  ✓ Maintain confidentiality of bid contents until opening date

╔═══════════════════════════════════════════════════════════════════════════════════╗
║                                                                                   ║
║                          END OF TENDER DOCUMENT                                   ║
║                                                                                   ║
║  Generated on:     {timestamp}                                       ║
║  Tender Number:    {tender_number}                                                     ║
║                                                                                   ║
║  ⚠️  This is a system-generated template. Please review, customize,             ║
║     and ensure compliance with all applicable laws and regulations                ║
║     before publication.                                                           ║
║                                                                                   ║
╚═══════════════════════════════════════════════════════════════════════════════════╝
    """
    return template.strip()


def generate_corrigendum(data):
    """
    Generates a Corrigendum/Amendment document based on a table of changes.
    """
    project_title = data.get('projectTitle', '[PROJECT TITLE]').upper()
    department = data.get('department', '[DEPARTMENT]')
    tender_number = data.get('tenderNumber', '[TENDER NUMBER]')
    amendment_id = data.get('amendmentId', '1')
    changes = data.get('changes', []) # List of dicts: {sno, reference, original, amended}
    
    date_str = datetime.now().strftime("%d %B, %Y")
    
    rows = ""
    for i, change in enumerate(changes):
        sno = str(change.get('sno', i + 1))
        ref = str(change.get('reference', ''))
        orig = str(change.get('original', ''))
        amended = str(change.get('amended', ''))
        
        rows += f"\n--- Amendment #{sno} ---\n"
        rows += f"REFERENCE: {ref}\n"
        rows += f"EXISTING:  {orig}\n"
        rows += f"AMENDED:   {amended}\n"
        rows += "------------------------\n"

    template = f"""
╔═══════════════════════════════════════════════════════════════════════════════════╗
║                                                                                   ║
║              GOVERNMENT OF ANDHRA PRADESH                                         ║
║                  CORRIGENDUM / AMENDMENT NO. {amendment_id.ljust(3)}                          ║
║                                                                                   ║
╚═══════════════════════════════════════════════════════════════════════════════════╝

DATE: {date_str}

PROJECT: {project_title}
TENDER REFERENCE: {tender_number}

The following amendments are hereby made to the RFP/Tender document for the 
above-mentioned project:

{rows}

All other terms and conditions of the RFP/Tender document remain unchanged.

By Order,

Authorized Signatory,
{department}

-----------------------------------------------------------------------------------
Generated on: {datetime.now().strftime("%d/%m/%Y, %H:%M:%S")}
"""
    return template.strip()

