# Backend Integration Guide for Normal Evaluation

## Current Status
The Normal Evaluation workflow has been **partially integrated** with the backend API. Here's what's been implemented:

### ✅ Completed
1. **File Upload State**: Added `normalFiles` state to store actual File objects
2. **File Upload Handler**: Modified to store files in state instead of just boolean flags
3. **API Call Setup**: Added FormData preparation and fetch call to `/api/evaluate-vendor`

### ⚠️ Remaining Work
The mock data generation logic (lines 1368-1459) needs to be replaced with backend result mapping.

## Required Changes

### Replace Mock Logic (Lines 1368-1459)
Replace the entire `Object.keys(normalDocumentChecklist).filter(...).map(...)` block with:

```tsx
// 3. Map Backend AI Results to Frontend Structure
const mockDocResults: ExtractedDocDetails[] = backendResult.evaluationTable.map((item: any) => {
  const isVerified = item.status === '✔';
  return {
    docName: item.document,
    fileName: 'uploaded_document.pdf',
    extracted: isVerified,
    verified: isVerified,
    remarks: isVerified ? 'AI Verified' : (item.extractedData || 'Verification Failed'),
    details: isVerified ? {
      'Extracted Information': item.extractedData,
      'Verification Status': 'Valid & Authentic'
    } : undefined
  };
});

setCurrentDocResults(mockDocResults);
```

### Update Compliance Calculation (Lines 1461-1464)
Replace:
```tsx
const allVerified = mockDocResults.length === totalCount && mockDocResults.every(d => d.verified);
const complianceStatus = allVerified ? 'Compliant' : 'Non-Compliant';
```

With:
```tsx
const complianceStatus = backendResult.finalStatus === 'SELECTED' ? 'Compliant' : 'Non-Compliant';
```

### Update Bidder Result (Lines 1467-1475)
Replace:
```tsx
const newResult: BidderResult = {
  id: normalEvaluationResults.length + 1,
  bidderName: contractor1Name || 'ABC Constructions',
  registerType: businessType,
  docsVerified: `${verifiedCount} / ${totalCount}`,
  status: complianceStatus,
  remarks: allVerified ? 'All documents valid' : `${totalCount - verifiedCount} documents rejected/missing`,
  docResults: mockDocResults
};
```

With:
```tsx
const newResult: BidderResult = {
  id: normalEvaluationResults.length + 1,
  bidderName: contractor1Name || 'Current Bidder',
  registerType: businessType,
  docsVerified: `${mockDocResults.filter(d => d.verified).length} / ${mockDocResults.length}`,
  status: complianceStatus,
  remarks: backendResult.remarks || (complianceStatus === 'Compliant' ? 'All documents valid' : 'Issues detected'),
  docResults: mockDocResults
};
```

### Update Toast Messages (Lines 1480-1482)
Replace:
```tsx
toast.success(allVerified ? "Bid Evaluation Complete!" : "Evaluation Complete with Warnings", {
  description: allVerified ? "All documents verified successfully." : "Some documents were rejected by AI checks."
});
```

With:
```tsx
toast.success(complianceStatus === 'Compliant' ? "Bid Evaluation Successful!" : "Evaluation Completed with Warnings", {
  description: complianceStatus === 'Compliant' 
    ? "All documents verified successfully by AI." 
    : "Some documents were flagged as invalid or missing."
});
```

## Backend API Contract

### Request
- **Endpoint**: `POST http://localhost:8011/api/evaluate-vendor`
- **Content-Type**: `multipart/form-data`
- **Body**:
  - `vendor_name`: string
  - `files`: File[] (multiple files)

### Response
```json
{
  "success": true,
  "result": {
    "evaluationTable": [
      {
        "document": "GST Certificate",
        "extractedData": "29ABCDE1234F1Z5",
        "status": "✔"
      }
    ],
    "finalStatus": "SELECTED" | "NOT SELECTED",
    "remarks": "string"
  }
}
```

## Testing
1. Start backend: `python backend_api.py`
2. Upload documents in Normal Evaluation
3. Click "Calculate & Evaluate Bid"
4. Verify real AI results appear in Tables 1, 2, and 3

## Python Dependencies
Ensure these are installed:
```bash
pip install python-docx pytesseract easyocr pdfplumber pdf2image pillow opencv-python
```
