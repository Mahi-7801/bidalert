# Amendment Form Template Enhancement

## Overview
Enhanced the Amendment page to properly handle form templates (like Form 3A) by detecting placeholders and providing input fields for users to manually fill in the missing content.

## Problem
When users added Form 3A (or other form templates) in the Amendments section, the form content showed only placeholders like `{{District}}`, `{{Date}}`, `{{Department}}`, etc., without any way to fill them in manually.

## Solution Implemented

### 1. **Form Template Detection**
- Added logic to detect when a missing field is a form template (e.g., "Form 3A", "Form 3B", etc.)
- Imported `formTemplates` from `@/data/formTemplates` to access template content

### 2. **Placeholder Extraction**
- Created `extractPlaceholders()` function that uses regex to find all `{{placeholder}}` patterns in form templates
- Returns a unique list of all placeholders that need to be filled

### 3. **Enhanced UI**
- **Form Template Badge**: Fields that are form templates now display a blue "Form Template" badge
- **Expandable Sections**: Instead of a simple input field, form templates show a button indicating how many fields need to be filled
- **Click to Expand**: Users can click "Fill X Fields" to expand a detailed form section
- **Smart Input Types**: 
  - Text areas for fields containing "description", "narrative", or "details"
  - Date inputs for fields containing "date"
  - Regular text inputs for other fields
- **Visual Hierarchy**: Expanded sections have a gradient blue background with clear visual separation

### 4. **State Management**
- `formFieldValues`: Stores values for each placeholder in each form template
- `expandedForms`: Tracks which forms are currently expanded
- `handleFormFieldChange()`: Updates values when users type in form fields
- `toggleFormExpansion()`: Expands/collapses form sections
- `fillFormTemplate()`: Replaces all placeholders with user-entered values

### 5. **Validation**
- Before generating the PDF, the system checks:
  1. All regular missing fields are filled
  2. All form template placeholders are filled
- Provides clear error messages showing which fields are still missing

### 6. **PDF Generation**
- When "Generate New Tender Document" is clicked:
  1. All form templates are filled with user-entered values
  2. The filled templates replace the original placeholder-filled templates
  3. Complete data is sent to the backend for PDF generation
  4. PDF is automatically downloaded

## User Workflow

1. User navigates to Amendment page with missing fields
2. For form templates (e.g., Form 3A):
   - User sees "Form Template" badge and "Fill X Fields" button
   - Clicks the button to expand the form
   - Fills in all required fields (marked with *)
   - Can collapse/expand as needed
3. For regular fields:
   - User enters values directly in the input field
4. Once all fields are filled:
   - Clicks "Generate New Tender Document"
   - System validates all fields (including form placeholders)
   - Generates PDF with all filled content
   - Auto-downloads the complete document

## Technical Details

### Files Modified
- `src/pages/Amendment.tsx`

### Key Functions Added
```typescript
extractPlaceholders(template: string): string[]
isFormTemplate(fieldKey: string): boolean
getFormTemplate(fieldKey: string): string
handleFormFieldChange(formKey: string, placeholderKey: string, value: string)
toggleFormExpansion(formKey: string)
fillFormTemplate(formKey: string): string
```

### New State Variables
```typescript
formFieldValues: Record<string, Record<string, string>>
expandedForms: Record<string, boolean>
```

## Benefits

1. ✅ **Complete Content**: Forms now have actual content instead of placeholders
2. ✅ **User-Friendly**: Clear, intuitive interface for filling form fields
3. ✅ **Validation**: Ensures all required fields are filled before generation
4. ✅ **Flexible**: Works with any form template that uses `{{placeholder}}` syntax
5. ✅ **Visual Feedback**: Clear indication of form templates vs regular fields
6. ✅ **Smart Inputs**: Appropriate input types based on field names

## Example: Form 3A

Form 3A has placeholders like:
- `{{District}}`
- `{{Date}}`
- `{{Department}}`
- `{{Project_Title}}`
- `{{Authorized_Signatory}}`

Now when users click on "Fill 5 Fields" (or however many placeholders exist), they see individual input fields for each placeholder with clear labels and appropriate input types.
