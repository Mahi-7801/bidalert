export const formTemplates: Record<string, string> = {
    "Form 3A": `FORM 3A: Declaration
[Location: {{District}}, Date: {{Date}}]

To:
{{Department}}

Subject: Selection of Project Management Consultants (PMC) for Construction of {{Project_Title}}.
Reference: RFP dated {{Date}}, for selection of PMC for the aforesaid project.

Dear Sir,
With reference to your RFP document dated {{Date}}, we, having examined all relevant documents and understood their contents, hereby submit our Pre-Qualification Proposal for selection as Project Management Consultant for the aforesaid project. The Proposal is unconditional and unqualified.

We are submitting our Proposal as [sole applicant / JV / Consortium] [with] [insert a list with full name and address of each JV / Consortium / Consultant].

We understand you are not bound to accept any Proposal you receive. If negotiations are held during the period of validity of the Proposal, we undertake to negotiate on the basis of the proposed staff. Our Proposal is binding upon us, subject only to the modifications resulting from negotiations in accordance with the RFP.

Further:
1. We acknowledge that {{Department}} will be relying on the information provided in the Proposal and documents accompanying the Proposal for selection of the Consultant. 
2. We certify that all information provided in the Proposal and in the supporting documents is true and correct; nothing has been omitted which renders such information misleading.
3. We shall make available to {{Department}} any additional information it may deem necessary or require for supplementing or authenticating the Proposal.
4. We certify that in the last 3 years, we have neither failed to perform on any contract, nor been expelled from any project or contract by any public authority.

We declare that:
- We have examined and have no reservations to the RFP, including any Addendum.
- We do not have any conflict of interest in accordance with the terms of RFP.
- We have not engaged in any corrupt, fraudulent, coercive, undesirable or restrictive practice.

We understand that you may cancel the selection process at any time and that you are neither bound to accept any Proposal that you may receive.

Yours sincerely,
Authorized Signature: {{Authorized_Signatory}}
Name of Firm: [Enter Firm Name]
Address: [Enter Address]`,

    "Form 3B": `FORM 3B: Format for Responsiveness of Proposal(Eligible Projects)
Project Specific Experience(Minimum {{Experience_Years}} Years Required)

    [Provide information on each assignment for which your firm was legally contracted either individually or as a major company within a JV.]

Assignment Name: [Enter Assignment Name]
Project Cost(Approx.value in INR Cr): [Enter Cost]
Location / Country: [Enter Location]
Name of Client: {{Department}}
Address of Client: [Enter Client Address]
Start Date(Month / Year): [Enter Start Date]
Completion Date(Month / Year): [Enter Completion Date]

Narrative Description of Project:
[Enter Narrative Description]


Description of actual services provided by your staff within the assignment:
[Enter Description of Services]


Firm's Name: [Enter Firm Name]
Authorized Signature: {{Authorized_Signatory}} `,

    "Form 3C": `FORM 3C: Experience of the Firm
Summary of similar Project Management Consultancy (PMC) assignments successfully completed in the last 7 years:

S.No | Name of Project | Name of Client | Cost of Assignment (Cr) | Period of Project
-----|-----------------|----------------|-------------------------|-------------------
1.   | [Assignment A]  | [Client A]     | [Value]                 | [Dates]
2.   | [Assignment B]  | [Client B]     | [Value]                 | [Dates]
3.   | [Assignment C]  | [Client C]     | [Value]                 | [Dates]

Note: Bidders must attach Completion Certificates / Work Orders for the projects listed above for technical qualification.`,

    "Form 3D": `FORM 3D: Format of Joint Bidding Agreement (for JV / Consortium)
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
- SIGNED FOR THIRD PART: [Signature]`,

    "Form 3E": `FORM 3E: Description of Approach, Methodology and Work Plan
Technical Approach and Methodology:
[Provide a detailed description of the approach to be used for {{Project_Title}}, specifically focusing on design validation, quality assurance, and project management tools.]

Organization and Staffing:
[Describe the proposed team structure and how the multidisciplinary team will interact with {{Department}}.]

Mobilization Strategy:
[Describe the timeline and process for mobilizing key personnel to the project site in the state of {{State}}.]`,

    "Form 3F": `FORM 3F: Format of Power of Attorney for Lead Member of JV / Consortium

Whereas {{Department}} (the "Authority") has invited proposals for "{{Project_Title}}".

    We, [Party 1], [Party 2], and[Party 3](the "Principals") irrevocably designate M / s[Lead Member Name] as the Member In - charge and Attorney for the Consortium.

The Attorney is authorized to conduct all business for and on behalf of the Consortium during the bidding process and performance of services.

    For[Party 1]: [Signature]
For[Party 2]: [Signature]
For[Party 3]: [Signature]
    (To be signed by all Members of the Consortium)`,

    "Form 3G": `FORM 3G: Format of Bank Guarantee for Bid Security(EMD)

BG No: [Enter BG No] Date: {{Date}}

In consideration of {{Department}} (the "Authority") having agreed to receive the proposal of [Name of Company] for selection as PMC for "{{Project_Title}}", we [Name of Bank] having registered office at [Enter Address] irrevocably and unconditionally guarantee the due fulfillment of terms and conditions of the RFP.

We undertake to pay to the Authority an amount of Rs. {{EMD_Amount}} as our primary obligation without any demur, if the Bidder shall fail to fulfill any terms and conditions of the RFP.

This Guarantee shall be valid for 180 days from the Proposal Due Date.

Signed and Delivered by[Name of Bank]:
By the hand of Mr / Ms [Enter Name], Authorised Official.`,

    "Form 3H": `FORM 3H: Team Composition and Task Assignments

(Core Team for {{Project_Title}})

S.No | Position | Name of Staff | Firm | Qualification | Experience (Yrs) | Specific Task
-----|----------|---------------|------|---------------|------------------|---------------
1.   | Project Lead| [Name]      | [Firm]| [M.Tech/Ph.D] | [15+]            | [Overall Mgmt]
2.   | Structural Sp| [Name]     | [Firm]| [M.Tech Struct]| [10+]            | [Design Review]
3.   | Quality Sp  | [Name]      | [Firm]| [B.E/M.Tech]  | [12+]            | [QS/QA Review]
4.   | Procurement | [Name]      | [Firm]| [MBA/B.E]     | [10+]            | [Tendering Support]

Note: Attach CVs for all proposed key personnel in the next section.`,

    "Form 3I": `FORM 3I: Comments and Suggestions on TOR and Facilities
To be submitted before the Pre - proposal conference.

    A: On the Terms of Reference(TOR)
1.[Clause No, Page No]: [Enter Comment]
2.[Clause No, Page No]: [Enter Comment]

B: On Data, Services, and Facilities provided by Client
1.[Clause No, Page No]: [Enter Comment]
2.[Clause No, Page No]: [Enter Comment]

C: General Comments
1.[Clause No, Page No]: [Enter Comment]`,

    "Form 3J": `FORM 3J: Description of Approach, Methodology and Work Plan
    (Maximum 40 single - sided A4 sheets)

1. Technical Approach and Methodology:
[Explain understanding of the assignment, challenges anticipated, and proposed approaches.]

2. Work Plan:
[Describe overall work plan, mobilization details, and key deliverables.]

3. Organization and Staffing:
[Discuss team structure, roles, and responsibilities of the integrated team.]`,

    "Form 3K": `FORM 3K: Team Composition and Task Assignments

Name of Staff | Firm | Qualification | Experience | Expertise | Position | Task
--------------| ------| ---------------| ------------| -----------| ----------| ------
    [Core Team] | [Firm] | [Qual.] | [Exp.] | [Expertise] | [Position] | [Task]
    | [Firm] | [Qual.] | [Exp.] | [Expertise] | [Position] | [Task]
    [Support] | [Firm] | [Qual.] | [Exp.] | [Expertise] | [Position] | [Task]
    | [Firm] | [Qual.] | [Exp.] | [Expertise] | [Position] | [Task]`,

    "Form 3L": `FORM 3L: Curriculum Vitae(CV) for Proposed Staff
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

[Signature of Staff Member][Signature of Auth.Rep]
Date: [Enter Date]                 Date: [Enter Date]`,

    "Form 3M": `FORM 3M: FORMAT FOR AFFIDAVIT
    (On Non - Judicial stamp paper of Rs 100 / -)

I, the undersigned, certify that all statements made in the RFP are true and correct.
Our firm M / s [Enter Firm Name] has not abandoned any work in India or abroad, nor have contracts been terminated for reasons attributed to us during the last 5 years.

We authorize {{Department}} to verify any information provided.

Signed by Authorized Signatory: {{Authorized_Signatory}}
Designation: [Enter Designation]
Date: {{Date}} `,

    "Form 3N": `FORM 3N: FORMAT FOR PROJECT UNDERTAKING
    (To be signed by Lead Member)

Ref: [Enter Ref No] Date: {{Date}}

To: {{Department}}

Sub: SELECTION OF PMC FOR {{Project_Title}}.

We have read and understood the RFP Document.We hereby represent and confirm that our bid / proposal is unconditional in all respects. 

We are not barred by Govt.of India, Govt.of Andhra Pradesh, or any state govt.from participating in similar projects.

Signed by Authorized Signatory: {{Authorized_Signatory}}
Name of Applicant: [Enter Name]`,

    "Form 3O": `FORM 3O: FORMAT FOR ANTI - COLLUSION UNDERTAKING

Anti - Collusion Certificate

We hereby certify and confirm that in the preparation and submission of this RFP, we have not acted in concert or in collusion with any other Applicant or person and have not done anything regarded as anti - competitive.

We further confirm that we have not offered any illegal gratification in cash or kind to any person in connection with this RFP.

Signed by Authorized Signatory: {{Authorized_Signatory}}
Name of Applicant: [Enter Name]
Date: {{Date}} `,

    "Form 3P": `FORM 3P: STATEMENT OF LEGAL CAPACITY
    (On Letterhead of the Applicant)

To: {{Department}}

Sub: SELECTION OF PMC FOR {{Project_Title}}.

I / We hereby confirm that we satisfy the terms and conditions laid down in the RFP document.
    I / We have agreed that[Applicant Name] will act as the Lead Member.
        I / We have agreed that[Name] will act as our Authorized Representative.

Yours faithfully,
    (Signature, Name, Designation)
For and on behalf of: [Enter Name]`,

    "Form 3Q": `FORM 3Q: DETAILS OF CONSORTIUM MEMBERS / SUB - CONSULTANTS

1. Details of the Firm:
- Name: [Enter Firm Name]
    - Address: [Enter Firm Address]
        - Fields of Expertise: [Enter Expertise]

2. Services Proposed to be Provided: [Enter Services]

3. Lead Person:
- Name: [Enter Name]       Designation: [Enter Designation]

4. Previous Experience Details:
[List relevant projects, locations, scope, and duration]`,

    "Form 4A": `FORM 4A: Financial Proposal Submission Form
[Location, Date]

To: {{Department}}

Subject: Financial Proposal for selection as PMC for {{Project_Title}}.

Dear Sir,
    We, the undersigned, offer to provide the services for {{Project_Title}} in accordance with your RFP.Our Financial Proposal is for the sum of[Amount in words and figures] inclusive of all Taxes, exclusive of GST.

Our Financial Proposal shall be binding upon us subject to modifications resulting from Contract negotiations.

Yours sincerely,
    Authorized Signature: {{Authorized_Signatory}} `,

    "Form 4B": `FORM 4B: Summary of Costs(Financial Proposal)
    (All amounts in INR)

Sl.No. | Item | Amount in Figures(Rs.) | Amount in Words
--------| ------| ------------------------| ----------------
    1. | ** Total Base Lump - sum Fee ** (For 4 Nos and 6 Nos Projects) | [Enter Amount] | [Enter Words]
2. | ** Variable Add - on Fee(Per Project) ** | --- | ---
    (i) | Project Type A(> Rs. 400 Crs) | [Enter Amount] | [Enter Words]
        (ii) | Project Type B(> Rs. 25 Crs) | [Enter Amount] | [Enter Words]
            (iii) | Large Project(> Rs. 500 Crs) | [Enter Amount] | [Enter Words]

                ** Total Financial Quote(Base + Add - ons as per trigger) **: [Enter Total Quote]

Note:
1. Base Fee covers: Team mobilization, PMO, reporting, DPR vetting, tendering support, construction supervision, quality monitoring, and DLP supervision.
2. Variable Add - on Fee: Triggered when additional projects beyond base scope are assigned.
3. Bid Parameter: Evaluation will be done on QCBS(80: 20) on the Base Fee only.
4. Future Scope: Performance - based extension possible beyond the initial contract period.

** Distribution of Fee Mechanism:**
    - Stage I(Pre - Construction): 10 % (Milestone: 40 % Bidding Docs, 40 % Signing, 20 % Clearances)
- Stage II(Construction Supervision): 80 % (Proportionate to financial progress of works)
- Stage III(Post - Construction / DLP): 10 % (Equally distributed month - wise)

Authorized Signature: {{Authorized_Signatory}}
Name of Firm: [Enter Firm Name]`,

    "Form of Contract": `SECTION 6: STANDARD FORM OF CONTRACT

DRAFT CONTRACT FOR CONSULTANCY SERVICES FOR

{{Project_Title}}

between

{{Department}}
(The Client)

and

[Selected Consultant]
(The Consultant)

Dated: {{Date}}

FORM OF CONTRACT
Contract to undertake {{Project_Title}}

This CONTRACT (hereinafter called the "Contract") is made on the {{Date}}, by and between

{{Department}}, having its registered office at [Enter Address], hereinafter referred to as the "Client" (which expression unless repugnant to context or meaning thereof shall include its successors, affiliates and assigns) of the First Part.

and

[Selected Consultant], having its registered office at [Enter Address] (hereinafter called the "Consultants")

WHEREAS
The Client has requested the Consultants to provide certain consulting services as defined in the General Conditions attached to this Contract (hereinafter called the "Services");
The Consultants, having represented to the Client that they have the required professional skills, personnel and technical resources, have agreed to provide the services on the terms and conditions set forth in this Contract.

NOW THEREFORE the parties hereto hereby agree as follows:
1. The following documents attached hereto shall be deemed to form an integral part of this Contract:
    a) The General Conditions of Contract (hereinafter called "GC");
    b) The Special Conditions of Contract (hereinafter called "SC");
    c) The following Appendices:
        Appendix A: Terms of reference containing, inter-alia, the Description of the Services and reporting requirements.
        Appendix B: Key Personnel, Resource Pool and Sub Professional Personnel, Task assignment, work Project, manning schedule, qualification requirements of key Personnel, resource pool.
        Appendix C: Approach and methodology.
        Appendix D: Duties of the Client.
        Appendix E: Cost Estimate.
        Appendix F: "Conformed Document" which incorporates all the changes, modifications and results of the contract discussion.
        Appendix G: Copy of Letter of Award.
        Appendix H: Copy of letter of Award/ acceptance by Consultant.
        Appendix I: Copy of Bank Guarantee for Performance Security.
        Appendix J: Clarifications.
        Appendix K: Hours of work for Consultants' Personnel.
        Appendix L: Correspondences.

2. The mutual rights and obligations of the Client and the Consultants shall be as set forth in the Contract; in particular:
    a) The Consultants shall carry out the Services in accordance with the provisions of the Contract; and
    b) Client will make payments to the Consultants in accordance with the provisions of the Contract.

3. Priority of documents: The Parties expressly agree that in the event of any conflict, inconsistency or contradiction between any clauses forming part of the documents constituting the Contract, and more particularly mentioned in Clause 1 (of this contract) hereinabove, the documents shall be interpreted in the following order of precedence:
    a) The provisions of this Contract shall override all provisions of other documents the Contract.
    b) The provisions of the SC shall be subject to the Contract, but shall override all provisions of other documents comprising the Contract;
    c) The provisions of the GC shall be subject to the Contract SC, but shall take precedence over all other documents comprising the Contract; and
    d) The Appendices shall subject to each of the Contract, SC and the GC.

4. Any decision of the Client in relation to the priority of documents shall be final and binding upon the Consultant.

IN WITNESS WHEREOF, the Parties hereto have caused this Contract to be signed in their respective names as of the day and year first above written.

FOR AND ON BEHALF OF Client
[Signature]
[Name]
[Designation]

FOR AND ON BEHALF OF CONSULTANT
[Signature]
[Name]
[Designation]

Witness:
1. [Signature, name and address]
2. [Signature, name and address]

-----------------------------------------------------------`,

    "General Conditions of Contract (GCC)": `GENERAL CONDITIONS OF CONTRACT

1. General provisions
1.1 Definitions
Unless the context otherwise requires, the following terms whenever used in this Contract have the following meanings:
- "Applicable Law" means the all laws, bye-laws, rules, regulations, orders, ordinances, protocols, codes, guidelines, policies, notices, directions, judgments, decrees and any other instruments having the force of law in India as they may be issued and in force from time to time;
- "Affiliate" means, with respect to any Party, any other entity that, directly or indirectly: (a) Controls such Party; (b) is Controlled by such Party; (c) is Controlled by the same person who, directly or indirectly, Controls such Party; and "Control" with respect to any person, shall mean: (a) the possession, directly or indirectly, of the power to direct or cause the direction of the management and policies of such person whether through the ownership of voting share capital, by agreement or otherwise or the power to elect more than one-half of the directors, partners or other individuals exercising similar authority with respect to such person; (b) the possession, directly or indirectly, of a voting interest of more than 50%; and the terms "Controlling" and "Controlled by" shall be construed accordingly;
- "Client" means the Party named in the Contract, who employs the Consultant;
- "Consultant" or "Consultants" means the party named in the Contract, who is employed as an independent professional firm by the Client to perform the Services;
- "Contract" means the Contract signed by the Parties, to which these General Conditions of Contract (GC) constitute a part, together with all other documents listed in this signed Contract;
- "Contract Price" means the price to be paid for the performance of the Services;
- "GC" means the General Conditions of Contract;
- "Government" means the Government of Client's country;
- "Local Currency" means the currency of the Government;
- "Member", in case the Consultants consist of a joint venture of more than one entity, means any of these entities, and "Members" means all of these entities;
- "Lead Firm / Member in Charge" means the entity specified in the SC to act on behalf of Each Member in exercising all the Consultants' rights and obligations towards the Client under this Contract;
- "Material Adverse Effect" means material adverse effect on (a) the ability of the Consultant to observe and perform any of its rights and obligations under and in accordance with the provisions of this Agreement and/or (b) the legality, validity, binding nature or enforceability of this Agreement;
- Master Services Agreement (MSA) shall mean the same as "contract";
- "Party" means the Client or the Consultants, as the case may be, and Parties means both of them;
- "Performance Security" shall mean the irrevocable and unconditional bank guarantee provided by the Consultant from a scheduled Indian bank as guarantee for the performance of its obligations in respect of the Contract;
- "Personnel" means persons hired by the Consultants or by any Sub-consultant as employees and assigned to the performance of the Services or any part thereof;
- "Project" means "{{Project_Title}}";
- "SC" means the Special Conditions of Contract by which these General Conditions of the Contract may be amended or supplemented;
- "Services" means the work to be performed by the Consultants pursuant to this Contract as described in TOR;
- "Sub-consultant" means any entity to which the Consultants subcontract any part of the Services in accordance with the provisions of this contract; and,
- "Work Order" means a specific directive or order to perform a defined scope for a defined duration and fee.

1.2 Law Governing Contract: This Contract, its meaning and interpretation, and the relation between the Parties shall be governed by the Applicable Laws of India and shall be subject to the jurisdiction of the Courts at [Enter Court Location].

1.3 Language: This Contract has been executed in the language specified in the SC, which shall be binding and controlling language for all matters relating to the meaning or interpretation of this Contract.

1.4 Notices: Any notice, request or consent made pursuant to the Contract shall be in writing and shall be deemed to have been made when delivered in person to an authorized representative of the Party to whom the communication is addressed, or when sent by registered mail, telex, telegram or facsimile to such Party at the address specified in the SC.

1.5 Location: The Services shall be performed at such locations as whether in Country or elsewhere, as the Client may approve.

1.6 Authorized Representatives: Any action required or permitted to be taken, and any document required or permitted to be executed, under this Contract by the Client or the Consultants may be taken or executed by the officials in the SC.

1.7 Taxes and Duties: Unless otherwise specified in the SC, the Consultants, Sub-consultants and their Personnel shall pay such taxes, duties, fees and other impositions as may be levied under the Applicable Law, the amount of which is deemed to have been included in the Contract Price. The Client shall be entitled to deduct any Taxes required to be deducted at source under Applicable Law from any payments to be made by it to the Consultant.

2. Commencement, completion, modification and termination of contract
2.1 Effectiveness of Contract: This Contract shall come into effect on the date the Contract is signed by both Parties or such other date as may be stated in the SC.
2.2 Commencement of Services: The Consultants shall commence the Services from 15th (fifteen) day of effectiveness of the Contract or any date prior to that, notified by the Client.
2.3 Expiration of Contract: Unless terminated earlier pursuant to relevant clauses in this contract hereof, this Contract shall expire when Services have been completed and all payments have been made at the end of such time period after the Effective Date as shall be specified in the SC.
2.4 Modification: Modification of the terms and conditions of this Contract, including any modification of the scope of the Services or of the Contract Price, may only be made by written agreement between the Parties.

2.5 Force Majeure
Definition: For the purposes of this Contract, "Force Majeure" means an event which is beyond the reasonable control of a Party, and which makes a Party's performance of its obligations under the Contract impossible or so impractical to be considered impossible under the circumstances, and includes, but not limited to war, riots, civil disorder, earthquake, fire, explosion, storm, flood or other adverse weather conditions.
(Standard Force Majeure clauses apply regarding No Breach, Extension of Time, and Payments).

2.6 Termination
By the client: The Client may terminate this Contract, by not less than thirty (30) days or sixty (60) days written notice of termination to the Consultants, to be given after the occurrence of any of the events specified in the full contract text (default, insolvency, etc.).
By the Consultants: The Consultants may terminate this Contract, by not less than thirty (30) days written notice to the Client, if the Client fails to pay money due within forty-five (45) days of notice, or due to Force Majeure.

3. Obligations of the Consultants
3.1 General: The Consultants shall perform the Services and carry out their obligations hereunder with all due diligence, efficiency and economy.
3.2 Conflict of interest: The Consultant shall disclose any Conflict of Interest.
3.3 Consultants Not to Benefit from Commissions, Discounts, etc.
3.4 Prohibition of Conflicting Activities.
3.5 Confidentiality.
3.6 Consultant's Actions Requiring Client's Prior Approval (e.g., subcontracting).
3.7 Reporting Obligations as per TOR.
3.8 Documents Prepared by the Consultants to be the Property of the Client.
3.9 Liability of the Consultants: As provided by Applicable Law or SC.
3.10 Insurance to be taken out by the Consultants: Professional Liability, Third Party, etc., as specified in SC.

4. Consultants' personnel
4.1 Description of Personnel: As described in the contract/TOR.
4.2 Removal and/or Replacement of Key Personnel: Procedures for replacing staff due to misconduct or resignation.

5. Obligations of the client
5.1 Assistance and Exemptions.
5.2 Access to land.

6. Payments to the consultants
6.1 As per Terms of Reference.
6.2 Currency: Indian Rupees.

7. Settlement of disputes
7.1 Amicable Settlement.
7.2 Disputes Settlement: Arbitration as specified in SC.

-----------------------------------------------------------`,

    "Special Conditions of Contract (SCC)": `SPECIAL CONDITIONS OF CONTRACT

The Special Conditions (SC) of contract contains number of amendments and supplements to clauses in the General Conditions of the Contract.

1. The contract price payable in Indian Rupees is [Enter Amount] (inclusive of service tax).
2. The Member in-charge is [Enter Name of Consultant].
3. The language is English.
4. The client address is: {{Department}} [Enter Address].
5. The consultant address is: [Enter Address].
6. The Authorized Representative for the client is [Enter Name/Designation].
7. The Authorized Representative for the consultant is [Enter Name/Designation].
8. The date on which this Contract will come into effect is {{Date}}.
9. Limitation of the Consultants' Liability towards the Client:
    a) Except in case of negligence or wilful misconduct, liability is limited to:
        i) No indirect or consequential loss;
        ii) Direct loss capped at total Professional Fees or Insurance proceeds (whichever is higher).
    b) Third Party liability limited to 3 times the Agreement Value.
10. Risks and coverage:
    - Third Party motor vehicle liability insurance.
    - Third Party liability insurance (min 3x Agreement Value).
    - Professional Liability Insurance (min 5 years, coverage equal to Agreement Value).
    - Employer's liability and workers' compensation insurance.

11. Distribution of Fee Mechanism:
    - Stage I (Pre-Construction): 10% (Milestone: 40% Bidding Docs, 40% Signing, 20% Clearances).
    - Stage II (Construction Supervision): 80% (Proportionate to financial progress).
    - Stage III (Post-Construction / DLP): 10% (Equally distributed month-wise).
    - Variable Add-ons: Paid after each new project is formally assigned via Work Order.
    * Note: Retention money @5% shall be retained from every payment.

12. Performance Security:
    - 5% of the total cost of Financial Proposal.
    - Valid until 180 days from the last deliverable.

13. Dispute Settlement: Arbitration in New Delhi under Arbitration and Conciliation Act, 1996.

-----------------------------------------------------------`,

    "Performance Bank Guarantee Format": `Annexure A: Form of Bank Guarantee for Performance Security

Ref.: Bank Guarantee:
Date: {{Date}}

Dear Sir,

In consideration of {{Department}} (hereinafter referred as the "Client") having awarded to M/s [Selected Consultant] (hereinafter referred to as the "Consultant"), an Assignment for preparation of {{Project_Title}} Contract by issue of Client's Contract Letter of Award No. [Enter Ref] dated {{Date}} and the same having been unequivocally accepted by the Consultant, resulting in a Contract valued at Rs. [Enter Amount] (hereinafter called the "Contract") and the Consultant having agreed to furnish a Bank Guarantee amounting to Rs. [Enter Amount] to the Client for performance of the said Agreement.

We [Name of Bank] incorporated under [law and country] having its Head Office at [Enter Address] (hereinafter referred to as the Bank), do hereby guarantee and undertake to pay the Client immediately on demand an or, all monies payable by the Consultant to the extent of Rs. [Enter Amount] as aforesaid at any time up to [Date] without any demur, reservation, contest, recourse or protest and/ or without any reference to the Consultant.

Any such demand made by the Client on the Bank shall be conclusive and binding notwithstanding any difference between the Client and the Consultant.
We agree that the Guarantee herein contained shall be irrevocable and shall continue to be enforceable until the Client discharges this guarantee.
The Client shall have the fullest liberty without affecting in any way the liability of the Bank under this Guarantee, from time to time to vary the advance or to extend the time for performance of the Contract.

The Bank also agrees that the Client at its option shall be entitled to enforce this Guarantee against the Bank as a principal debtor.

This Guarantee shall be irrevocable and shall remain in full force and effect until discharge by the Bank of all its obligations hereunder.

Notwithstanding anything contained herein above our liability under this guarantee is limited to Rs. [Enter Amount] and it shall remain in force up to and including [Date].

Date this {{Date}} at [Place].

WITNESS
1. [Signature, name and address]
2. [Signature, name and address]

[Official Address]
Designation
[With Bank Stamp]
Attorney as Per Power of Attorney No.
Dated: [Enter Date]`
};
