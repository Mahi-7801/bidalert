# Draft vs Amendment Page - Field Display Logic

## 🎯 Correct Workflow

### **Draft Page** (Initial Creation)
**Purpose**: Create a new tender document by filling basic information and selecting which forms to include.

**What should be shown:**
- ✅ Basic tender information fields (Name of Work, Department, Estimated Cost, etc.)
- ✅ Form selection checkboxes (Form 3A, 3B, 3C, etc.)
- ✅ Document upload sections
- ❌ **NOT** form placeholder fields (District, Date, Firm Name, etc.)

**User Actions:**
1. Fill in basic tender information
2. Select which forms to include (checkboxes)
3. Click "Continue to Validation"

---

### **Amendment Page** (Fix Missing Data)
**Purpose**: Fill in missing form placeholder fields for selected forms.

**What should be shown:**
- ✅ List of missing forms with "Add Form" buttons
- ✅ When "Add Form" is clicked: Expandable section with placeholder input fields
- ✅ Form placeholder fields (District, Date, Firm Name, Assignment Name, etc.)

**User Actions:**
1. See list of missing forms
2. Click "Add Form" on a form
3. Fill in all placeholder fields (District, Date, etc.)
4. Click "Generate New Tender Document"

---

## ❌ Current Issue

**Problem**: Form placeholder fields are showing in the Draft page instead of only in the Amendment page.

**What's happening:**
```
Draft Page (WRONG):
├─ Basic Information ✅
├─ Form Selection ✅
└─ 📝 Form-Specific Fields ❌ (Should NOT be here!)
    ├─ Location: {{District}}, Date: {{Date}}
    ├─ Firm Name
    ├─ Assignment Name
    └─ ... (all placeholder fields)
```

**What should happen:**
```
Draft Page (CORRECT):
├─ Basic Information ✅
└─ Form Selection ✅

Amendment Page (CORRECT):
├─ Missing Forms List
└─ When "Add Form" clicked:
    └─ 📝 Form-Specific Fields ✅
        ├─ Location: {{District}}, Date: {{Date}}
        ├─ Firm Name
        ├─ Assignment Name
        └─ ... (all placeholder fields)
```

---

## ✅ Solution

### **Remove from Draft Page:**
The `DynamicFormFields` component or any section showing form placeholder fields should be removed from the Draft page.

### **Keep in Amendment Page:**
The form placeholder fields should ONLY appear in the Amendment page when:
1. A form is detected as missing
2. User clicks "Add Form"
3. The expandable section shows all placeholder inputs

---

## 📋 Expected User Experience

### Step 1: Draft Page
```
User fills:
- Name of Work: "Highway Construction"
- Department: "PWD"
- Estimated Cost: "₹50 Crores"

User selects forms:
☑ Form 3A (Declaration)
☑ Form 3B (Experience Details)
☑ Form 3C (Experience of the Firm)

User clicks: "Continue to Validation"
```

### Step 2: Validation
```
System checks:
- Form 3A: Missing (needs placeholder values)
- Form 3B: Missing (needs placeholder values)
- Form 3C: Missing (needs placeholder values)

System redirects to: Amendment Page
```

### Step 3: Amendment Page
```
Shows:
1. Form 3A (Declaration) [Add Form]
2. Form 3B (Experience Details) [Add Form]
3. Form 3C (Experience of the Firm) [Add Form]

User clicks "Add Form" on Form 3B:
↓
Expands to show:
📄 Fill Form Fields for Form 3B
├─ Project Name: [___________]
├─ Client Name: [___________]
├─ Project Value: [___________]
├─ Duration: [___________]
└─ ... (all placeholders)

User fills all fields and clicks:
"Generate New Tender Document"
```

---

## 🔧 Fix Required

**File to modify**: `src/pages/Draft.tsx`

**Action**: Remove or comment out the section that displays form placeholder fields.

**Look for**:
- `DynamicFormFields` component
- Any section titled "Form-Specific Fields" or "📝 Form-Specific Fields"
- Any code that extracts and displays placeholders from form templates

**These should ONLY be in**: `src/pages/Amendment.tsx` (which is already correctly implemented)

---

## ✅ After Fix

**Draft Page**: Clean interface with only basic fields and form selection
**Amendment Page**: Shows form placeholder fields when "Add Form" is clicked

This will provide a clear, logical workflow for users! 🎉
