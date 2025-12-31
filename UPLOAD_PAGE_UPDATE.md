# Upload Page - Local Database Integration

## ✅ Backend Ready

I've added a new endpoint to `backend_api.py`:

### `POST /api/analyze-document`
- **Purpose**: Analyze uploaded tender/bid documents
- **Input**: File + document_type
- **Output**: Analysis with summary, key points, extracted data, compliance score
- **Features**:
  - Extracts text from PDF
  - Analyzes with AI (InsForge API)
  - Falls back to basic analysis if AI unavailable
  - Returns structured analysis data

## 🔄 How to Update Upload.tsx

Replace the `handleUpload` function with this simplified version:

```typescript
const handleUpload = async () => {
  if (!file || !documentType) {
    toast.error('Please select a file and document type');
    return;
  }

  try {
    setUploading(true);
    setProgress(10);

    // Get current user
    const { data: userData } = await insforge.auth.getCurrentUser();
    const userId = userData?.user?.id || "user_" + Date.now();

    setProgress(20);

    // Step 1: Upload file
    const formData = new FormData();
    formData.append('file', file);
    formData.append('user_id', userId);
    formData.append('document_type', documentType);

    const uploadRes = await fetch('http://localhost:8011/api/upload-document', {
      method: 'POST',
      body: formData,
    });

    const uploadResult = await uploadRes.json();
    setProgress(50);
    setAnalyzing(true);

    // Step 2: Analyze document
    const analyzeFormData = new FormData();
    analyzeFormData.append('file', file);
    analyzeFormData.append('document_type', documentType);

    const analyzeRes = await fetch('http://localhost:8011/api/analyze-document', {
      method: 'POST',
      body: analyzeFormData,
    });

    const analyzeResult = await analyzeRes.json();
    setProgress(80);

    // Step 3: Save analysis
    const saveFormData = new FormData();
    saveFormData.append('document_id', uploadResult.document_id);
    saveFormData.append('user_id', userId);
    saveFormData.append('summary', analyzeResult.analysis.summary);
    saveFormData.append('key_points', JSON.stringify(analyzeResult.analysis.keyPoints));
    saveFormData.append('extracted_data', JSON.stringify(analyzeResult.analysis.extractedData));
    saveFormData.append('compliance_score', analyzeResult.analysis.complianceScore.toString());

    await fetch('http://localhost:8011/api/save-analysis', {
      method: 'POST',
      body: saveFormData,
    });

    setProgress(100);
    setAnalysis(analyzeResult.analysis);
    setValidation({
      isCompliant: analyzeResult.analysis.complianceScore >= 60,
      validationScore: analyzeResult.analysis.complianceScore,
      issues: [],
      recommendations: analyzeResult.analysis.keyPoints,
      missingClauses: analyzeResult.analysis.missingClauses || [],
      financialIssues: [],
      policyViolations: []
    });

    toast.success('Document uploaded and analyzed successfully!');

  } catch (error: any) {
    console.error('Upload error:', error);
    toast.error(error.message || 'Failed to upload document');
  } finally {
    setUploading(false);
    setAnalyzing(false);
  }
};
```

## 🚀 Testing

1. **Restart backend**:
   ```bash
   python backend_api.py
   ```

2. **Test upload**:
   - Go to Upload page
   - Select a PDF file
   - Choose document type
   - Click "Upload and Analyze"

3. **Check results**:
   - File saved in `./uploads/` folder
   - Metadata in MySQL `documents` table
   - Analysis in MySQL `document_analyses` table
   - Audit log in MySQL `audit_logs` table

## 📊 API Flow

```
User uploads file
    ↓
POST /api/upload-document
    → Saves file to ./uploads/
    → Saves metadata to MySQL
    → Returns document_id
    ↓
POST /api/analyze-document
    → Extracts text from PDF
    → Analyzes with AI
    → Returns analysis results
    ↓
POST /api/save-analysis
    → Saves analysis to MySQL
    ↓
Display results to user
```

## ✅ Benefits

- **Local storage** - Files in `./uploads/`
- **MySQL database** - All metadata stored locally
- **AI analysis** - Automatic document analysis
- **Fallback** - Works even if AI unavailable
- **Complete audit trail** - All actions logged

## 🔧 Next Steps

1. Update `Upload.tsx` with the new `handleUpload` function
2. Remove old InsForge storage code
3. Test the upload flow
4. Verify data in MySQL database
