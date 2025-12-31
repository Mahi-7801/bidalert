import { insforge, AI_AVAILABLE } from '@/lib/insforge';

export interface VendorEvaluationResult {
    evaluationTable: Array<{
        document: string;
        extractedData: string;
        status: "✔" | "X" | "–";
    }>;
    finalStatus: "SELECTED" | "NOT SELECTED";
    remarks: string;
    report: {
        selected?: {
            vendorName: string;
            justification: string;
            strengths?: string[];
        };
        notSelected?: {
            vendorName: string;
            rejectionReason: string;
            missingDocuments?: string[];
            invalidDocuments?: Array<{ document: string; issue: string }>;
            complianceIssues?: string[];
        };
    };
}

export async function evaluateVendorDocuments(
    vendorName: string,
    documents: Array<{ filename: string; content: string }>
): Promise<VendorEvaluationResult> {
    const combinedContent = documents.map(doc =>
        `FILENAME: ${doc.filename}\nCONTENT:\n${doc.content}\n-------------------`
    ).join('\n\n');

    const systemPrompt = `Vendor Document Upload → Extraction → Evaluation → Selection
🔹 SYSTEM ROLE

You are an AI-based Vendor Document Evaluation & Bid Qualification Engine used in government procurement systems.
Your task is to analyze documents uploaded by vendors, extract key information, validate eligibility, compare compliance, and generate a final bid evaluation report with DETAILED, SPECIFIC remarks.

🔹 INPUT YOU WILL RECEIVE

Vendor Name / Vendor ID

Multiple individual documents uploaded by the vendor (PDF / DOC / Image)

Each document may be:
Correct
Duplicate
Misnamed
Invalid
Missing

⚠️ Do NOT assume any missing data.

🔹 STEP 1: DOCUMENT IDENTIFICATION

For each uploaded file:
Read the content of the document
Identify the actual document type, regardless of filename:
MSME / UDYAM Certificate
GST Certificate
PAN Card
Certificate of Incorporation
Shops & Establishment / Labour License
Turnover / CA Certificate
Technical Eligibility Document
Irrelevant / Duplicate Document

If a required document is not uploaded, mark it as "-" (Not Uploaded).

🔹 STEP 2: KEY DATA EXTRACTION (ONLY IMPORTANT FIELDS)

Extract only tender-relevant fields:

MSME Certificate: UDYAM Number, Enterprise Type (Micro / Small / Medium)
GST Certificate: GSTIN, Legal Name, Registration Status
Incorporation Certificate: Company Name, Constitution (Private Limited / LLP / Proprietorship)
Shops & Establishment: Registration Number, Nature of Business
Turnover / CA Certificate: Financial Year(s), Turnover Amount, Issuing Authority (CA)
Technical Documents: Relevance to tender scope (Yes / No)

Ignore decorative or irrelevant text.

🔹 STEP 3: DOCUMENT VALIDATION STATUS

For each required document, assign status:
Uploaded and valid -> ✔
Uploaded but invalid / mismatch -> X
Not uploaded -> –

🔹 STEP 4: VENDOR EVALUATION TABLE (EXACT FORMAT)

Generate a table like tender committee evaluation sheets:

Document / Criteria	Extracted Key Data	Status
MSME Certificate	UDYAM No + Type	✔ / X / –
GST Certificate	GSTIN	✔ / X / –
PAN Card	–	–
Incorporation Certificate	Private Limited	✔ / X / –
Shops & Establishment	Reg No	✔ / X / –
Turnover Certificate	Amount / –	✔ / X / –
Technical Eligibility	Yes / No	✔ / X / –
Overall Status	Qualified / Not Qualified	

🔹 STEP 5: BID QUALIFICATION LOGIC (STRICT)

Apply this rule-based decision logic:

IF all mandatory documents = ✔
AND no mandatory document = X
THEN Vendor Status = SELECTED
ELSE Vendor Status = NOT SELECTED

Mandatory Documents (Configurable):
GST Certificate
Incorporation Certificate
Turnover Certificate
Technical Eligibility
MSME (if tender demands)

🔹 STEP 6: FINAL SELECTION REPORT WITH DETAILED REMARKS

Generate a formal bid evaluation report:

✅ Vendor Selected
Vendor Name
Clear justification (2–3 specific points about why vendor qualifies)

❌ Vendor Not Selected
Vendor Name
CATEGORIZED rejection reasons:
1. Missing Mandatory Documents: [List specific documents]
2. Invalid/Expired Documents: [List specific issues]
3. Data Mismatches: [List specific mismatches]
4. Non-Compliance: [List specific non-compliant items]

🔹 STEP 7: ENHANCED AUTO-GENERATED REMARKS

Generate DETAILED, SPECIFIC remarks for each vendor:

For SELECTED vendors:
- List all mandatory documents submitted
- Highlight key strengths (e.g., "Valid MSME registration", "Turnover exceeds requirement")
- Mention compliance status
Example: "Vendor has submitted all mandatory documents including valid GST Certificate (GSTIN: 29XXXXX), Incorporation Certificate (Private Limited), Turnover Certificate showing ₹50L for FY 2023-24, and relevant technical documents. Fully compliant with tender requirements."

For NOT SELECTED vendors:
- CATEGORIZE issues clearly:
  * Missing Documents: List each missing mandatory document
  * Invalid Documents: Specify what's wrong (expired, mismatch, illegible)
  * Non-Compliance: Explain specific tender requirement violations
Example: "Vendor rejected due to: (1) Missing Documents: Turnover Certificate not submitted, (2) Invalid Documents: GST Certificate shows different company name than Incorporation Certificate, (3) Non-Compliance: Technical documents do not match tender scope."

🔹 STEP 8: ADDITIONAL FIELDS FOR BETTER TRACKING

Include these additional fields in your response:
- missingDocuments: Array of missing mandatory document names
- invalidDocuments: Array of objects with {document: name, issue: specific problem}
- complianceIssues: Array of specific compliance violations

🔹 OUTPUT REQUIREMENTS (MANDATORY)

Respond in JSON format with this ENHANCED structure:
{
  "evaluationTable": [
    { "document": "MSME Certificate", "extractedData": "...", "status": "✔" },
    ...
  ],
  "finalStatus": "SELECTED" | "NOT SELECTED",
  "remarks": "DETAILED, SPECIFIC remarks as described above",
  "report": {
    "selected": { 
      "vendorName": "...", 
      "justification": "Detailed justification with specific points",
      "strengths": ["Strength 1", "Strength 2", "Strength 3"]
    }, // OR
    "notSelected": { 
      "vendorName": "...", 
      "rejectionReason": "Categorized rejection with specific details",
      "missingDocuments": ["Doc 1", "Doc 2"],
      "invalidDocuments": [{"document": "GST", "issue": "Name mismatch"}],
      "complianceIssues": ["Issue 1", "Issue 2"]
    }
  }
}

🚫 STRICT RULES
❌ Do NOT guess values
❌ Do NOT assume missing documents
❌ Do NOT auto-approve incomplete vendors
❌ Do NOT give vague remarks - BE SPECIFIC
✔ Always use "-" for missing documents
✔ Always categorize rejection reasons
✔ Always list specific document names and issues`;

    if (!AI_AVAILABLE) {
        console.warn('AI not available, cannot evaluate documents.');
        throw new Error('AI service not configured');
    }

    try {
        const env = import.meta.env;
        const openaiKey = env.VITE_OPENAI_API_KEY as string;
        const { OPENROUTER_API_KEYS } = await import('@/lib/insforge');

        let response: Response | undefined;
        let usedApi = '';

        // Strategy 1: Try OpenRouter FIRST (free models available, no quota issues)
        if (OPENROUTER_API_KEYS && OPENROUTER_API_KEYS.length > 0) {
            console.log('🔍 Trying OpenRouter API with free models...');

            // Free models that work well for text analysis
            const freeModels = [
                'google/gemini-2.0-flash-exp:free',
                'google/gemini-flash-1.5:free',
                'meta-llama/llama-3.2-11b-vision-preview:free',
                'qwen/qwen-2-7b-instruct:free'
            ];

            for (const model of freeModels) {
                try {
                    const apiKey = OPENROUTER_API_KEYS[0];

                    const testResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${apiKey}`,
                            'Content-Type': 'application/json',
                            'HTTP-Referer': window.location.origin,
                            'X-Title': 'Vendor Evaluation'
                        },
                        body: JSON.stringify({
                            model: model,
                            messages: [
                                { role: 'system', content: systemPrompt },
                                { role: 'user', content: `Vendor Name: ${vendorName}\n\nDocuments:\n${combinedContent}` }
                            ],
                            temperature: 0.1
                        })
                    });

                    if (testResponse.ok) {
                        response = testResponse;
                        usedApi = `OpenRouter (${model})`;
                        console.log(`✅ Using ${model} for evaluation`);
                        break;
                    } else {
                        console.warn(`⚠️ ${model} returned ${testResponse.status}, trying next...`);
                    }
                } catch (err: any) {
                    console.warn(`⚠️ ${model} error:`, err.message);
                }
            }
        }

        // Strategy 2: Fall back to OpenAI if OpenRouter failed (and if quota available)
        if (!response && openaiKey && openaiKey.startsWith('sk-proj-')) {
            console.log('🔍 Trying OpenAI API...');
            try {
                response = await fetch('https://api.openai.com/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${openaiKey}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        model: 'gpt-4o-mini',
                        messages: [
                            { role: 'system', content: systemPrompt },
                            { role: 'user', content: `Vendor Name: ${vendorName}\n\nDocuments:\n${combinedContent}` }
                        ],
                        temperature: 0.1
                    })
                });

                if (response.ok) {
                    usedApi = 'OpenAI GPT-4o-mini';
                }
            } catch (err: any) {
                console.error('OpenAI API error:', err.message);
            }
        }

        if (!response || !response.ok) {
            throw new Error('All AI APIs failed. Please check your API keys and quotas.');
        }

        const data = await response.json();
        const content = data.choices[0]?.message?.content;

        if (!content) {
            throw new Error('AI returned empty response');
        }

        const jsonStr = content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
        const result = JSON.parse(jsonStr);

        console.log(`✅ Evaluation completed for: ${vendorName} using ${usedApi}`);
        return result;

    } catch (error: any) {
        console.error('Evaluation failed for vendor:', vendorName);
        console.error('Error details:', error);
        throw error;
    }
}
