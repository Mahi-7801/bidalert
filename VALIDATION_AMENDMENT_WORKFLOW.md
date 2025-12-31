# Validation & Amendment Workflow Implementation Plan

## User's Requirement

**Workflow:**
1. **Draft Page** → User fills tender details
2. **Generate Document** → User clicks button
3. **Validation Check** → System validates all required inputs
4. **Show Missing Fields** → If validation fails, show which fields are missing
5. **Continue to Amendment** → Navigate to Amendment page
6. **Amendment Page**:
   - Show existing data on one side
   - Show missing/incomplete data on the other side
   - User updates missing data
   - Click "Generate Document" → Download complete PDF

## Current Status

✅ **Already Implemented:**
- `getValidationErrors()` function in Draft.tsx (lines 601-646)
- Amendment.tsx page with two-column layout
- Missing fields grouped by category
- PDF generation after amendment

⚠️ **Needs Implementation:**
- Connect "Generate Document" button to validation
- Navigate to Amendment page when validation fails
- Pass validation data to Amendment page
- Show validation modal/alert before navigation

## Implementation Steps

### Step 1: Update Draft.tsx - Add Validation to Generate Button

Find the `handleDraft()` function (around line 1138) and modify it to:

```typescript
const handleGenerateWithValidation = async () => {
  // Step 1: Run validation
  const errors = getValidationErrors();
  
  // Step 2: If there are errors, navigate to Amendment
  if (errors.length > 0) {
    toast.warning(`Found ${errors.length} missing field(s). Redirecting to Amendment page...`);
    
    // Prepare tender data
    const tenderData = {
      // ... all current form values
      projectTitle,
      tenderCategory,
      department,
      // ... etc
    };
    
    // Navigate to Amendment with missing fields
    navigate('/amendment', {
      state: {
        missingData: errors.map(err => ({
          category: err.section,
          key: err.field.toLowerCase().replace(/ /g, '_'),
          label: err.field,
          type: 'text',
          current_value: getCurrentFieldValue(err.field),
          status: 'missing'
        })),
        tenderData: tenderData,
        validationResult: {
          summary: {
            status: 'incomplete',
            completion: `${Math.round(((getTotalFields() - errors.length) / getTotalFields()) * 100)}%`,
            filled: getTotalFields() - errors.length,
            total: getTotalFields(),
            missing: errors.length
          },
          missing_data: errors
        }
      }
    });
    return;
  }
  
  // Step 3: If no errors, proceed with PDF generation
  toast.success('All fields validated! Generating document...');
  await handleDraft(); // Call existing PDF generation logic
};
```

### Step 2: Add Helper Functions

```typescript
const getTotalFields = () => {
  // Count all form fields
  return 50; // Adjust based on your actual field count
};
```

### Step 3: Update the Generate Button

Find the "Generate Tender Document" button and update its onClick:

```tsx
<Button
  onClick={handleGenerateWithValidation}
  disabled={drafting || pdfGenerating}
  size="lg"
  className="w-full"
>
  {pdfGenerating ? (
    <>
      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      Generating 110-Page PDF...
    </>
  ) : (
    <>
      <FileCheck className="mr-2 h-4 w-4" />
      Validate & Generate Document
    </>
  )}
</Button>
```

### Step 4: Add Validation Modal (Optional)

Before navigating to Amendment, show a modal:

```tsx
const [showValidationModal, setShowValidationModal] = useState(false);
const [validationErrors, setValidationErrors] = useState<any[]>([]);

// In handleGenerateWithValidation:
if (errors.length > 0) {
  setValidationErrors(errors);
  setShowValidationModal(true);
  return;
}

// Modal Component:
{showValidationModal && (
  <Dialog open={showValidationModal} onOpenChange={setShowValidationModal}>
    <DialogContent className="max-w-2xl">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-500" />
          Validation Required
        </DialogTitle>
        <DialogDescription>
          {validationErrors.length} required field(s) are missing. Please complete them to generate the document.
        </DialogDescription>
      </DialogHeader>
      
      <div className="max-h-96 overflow-y-auto">
        <div className="space-y-2">
          {validationErrors.map((error, index) => (
            <div key={index} className="flex items-start gap-2 p-3 bg-red-50 rounded-lg border border-red-200">
              <AlertCircle className="h-4 w-4 text-red-600 mt-0.5" />
              <div>
                <div className="font-medium text-red-900">{error.field}</div>
                <div className="text-xs text-red-600">{error.section}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <DialogFooter>
        <Button variant="outline" onClick={() => setShowValidationModal(false)}>
          Cancel
        </Button>
        <Button onClick={() => {
          setShowValidationModal(false);
          // Navigate to Amendment
          navigate('/amendment', { state: { ... } });
        }}>
          <ArrowRight className="mr-2 h-4 w-4" />
          Continue to Amendment
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)}
```

### Step 5: Update Amendment.tsx

The Amendment page is already well-implemented! Just ensure it:
1. ✅ Receives data from Draft via `location.state`
2. ✅ Shows missing fields grouped by category
3. ✅ Allows user to fill in missing data
4. ✅ Generates PDF when complete

### Step 6: Add Success Flow

After PDF generation in Amendment:

```typescript
// In handleRegenerateDocument:
if (result.success) {
  setGeneratedPdfUrl(result.download_url);
  toast.success(`✅ Document generated successfully!`);
  
  // Auto-download
  window.open(`http://localhost:8011${result.download_url}`, '_blank');
  
  // Show success and navigate options
  setTimeout(() => {
    toast.success('You can now proceed to Evaluation or create a new tender.', {
      action: {
        label: 'Go to Evaluation',
        onClick: () => navigate('/evaluation')
      }
    });
  }, 1500);
}
```

## File Changes Required

### Files to Modify:
1. ✅ `src/pages/Draft.tsx` - Add validation logic
2. ✅ `src/pages/Amendment.tsx` - Already implemented
3. ✅ `src/components/ui/dialog.tsx` - For validation modal (if needed)

### New Components (Optional):
- `ValidationModal.tsx` - Reusable validation modal component

## Testing Checklist

- [ ] Fill Draft form partially
- [ ] Click "Generate Document"
- [ ] Verify validation modal shows missing fields
- [ ] Click "Continue to Amendment"
- [ ] Verify Amendment page shows missing fields
- [ ] Fill in missing fields
- [ ] Click "Regenerate Complete Document"
- [ ] Verify PDF downloads
- [ ] Verify success message shows
- [ ] Test with all fields filled (should skip Amendment)

## Benefits

1. **User-Friendly**: Clear indication of what's missing
2. **Efficient**: Users can fix issues before generation
3. **Professional**: Guided workflow prevents errors
4. **Transparent**: Shows completion percentage
5. **Flexible**: Users can go back to Draft if needed

## Next Steps

Would you like me to:
1. Implement the validation logic in Draft.tsx?
2. Add the validation modal component?
3. Test the complete workflow?
4. Add additional validation rules?
