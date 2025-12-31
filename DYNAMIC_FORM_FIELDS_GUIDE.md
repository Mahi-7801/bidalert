# Dynamic Form Fields Feature

## Overview

This feature automatically generates input fields based on the forms you select (Form 3A, Form 4B, etc.). When you check checkboxes for specific forms, the system extracts all `[Enter ...]` placeholders and creates corresponding input fields dynamically.

## How It Works

### 1. **Form Field Extraction** (`src/utils/formFieldExtractor.ts`)

The system scans selected form templates and extracts placeholders like:
- `[Enter Firm Name]` → Creates a text input labeled "Firm Name"
- `[Enter Description]` → Creates a textarea labeled "Description"
- `[Enter Date]` → Creates a date input labeled "Date"
- `[Enter Amount]` → Creates a number input labeled "Amount"

### 2. **Dynamic UI Component** (`src/components/DynamicFormFields.tsx`)

When you select forms by checking their checkboxes, a new card appears showing:
- **Form-Specific Fields**: All extracted input fields organized in a grid
- **Signature & Seal Section**: Separated section for signature-related fields
- **Smart Field Types**: Automatically determines if a field should be text, textarea, date, or number

### 3. **Automatic Placeholder Replacement** (`Draft.tsx`)

When generating the document:
1. System replaces `{{Variables}}` with global values (Department, Project Title, Date, etc.)
2. System replaces `[Enter ...]` placeholders with values you entered in dynamic fields
3. Empty dynamic fields remain as placeholders in the generated document

## Usage Example

### Step 1: Select Forms
Check the boxes for forms you want to include:
- ✅ Form 3A
- ✅ Form 4B
- ✅ Form of Contract

### Step 2: Fill Dynamic Fields
A new "Form-Specific Fields" card appears with inputs like:
- **Firm Name**: `ABC Consultants Pvt Ltd`
- **BG No**: `BG12345`
- **Assignment Name**: `Road Construction Project`
- **Cost**: `50000000`
- **Narrative Description**: `Complete road infrastructure development...`

### Step 3: Generate Document
Click "Generate Final Tender Document" and all your inputs will be filled in the selected forms!

## Field Type Detection

The system automatically determines field types:

| Pattern in Label | Field Type | Example |
|-----------------|------------|---------|
| Contains "date" | Date Input | `[Enter Date]` |
| Contains "description", "narrative", "comment" | Textarea | `[Enter Description]` |
| Contains "amount", "cost", "turnover" | Number Input | `[Enter Amount]` |
| Default | Text Input | `[Enter Firm Name]` |

## Benefits

✅ **No Manual Template Editing**: Fields are extracted automatically  
✅ **Consistent Data Entry**: Same data used across all forms  
✅ **Smart Validation**: Appropriate input types for each field  
✅ **Time Saving**: Fill once, apply everywhere  
✅ **Error Reduction**: No need to search for placeholders manually  

## Technical Implementation

```typescript
// 1. Extract fields from selected forms
const dynamicFields = extractFieldsFromForms(formTemplates, selectedFormIds);

// 2. Store user inputs
const [dynamicFormValues, setDynamicFormValues] = useState<Record<string, string>>({});

// 3. Replace placeholders when generating document
content = fillFormFields(content, dynamicFormValues);
```

## Example Workflow

```
User Action                    System Response
─────────────────────────────────────────────────────────
Check "Form 3A" ───────────────> Scans Form 3A template
                                 Finds: [Enter Firm Name], [Enter Address], [Signature]
                                 
Check "Form 4B" ───────────────> Scans Form 4B template
                                 Finds: [Enter Amount], [Enter Words], [Enter Total Quote]
                                 
                                 Displays 6 input fields in "Form-Specific Fields" card
                                 
Fill "Firm Name" ──────────────> Stores value in dynamicFormValues
Fill "Amount" ─────────────────> Stores value in dynamicFormValues
                                 
Generate Document ─────────────> Replaces all [Enter Firm Name] with actual firm name
                                 Replaces all [Enter Amount] with actual amount
                                 Keeps empty placeholders as-is for manual filling
```

## Notes

- Fields are grouped by category (General vs Signatures)
- Duplicate field names across forms  are merged (filled once, applied everywhere)
- Empty fields won't break the document - they remain as `[Enter ...]` placeholders
- All field values are saved when you save the draft
