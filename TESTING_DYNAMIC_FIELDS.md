# 🧪 Testing Dynamic Form Fields

## Steps to Test:

### 1. **Start Dev Server**
```bash
npm run dev
```

### 2. **Open Browser Console** (F12)
Look for these debug messages when you check Form 3A:

### 3. **Check Form 3A**
When you check the Form 3A checkbox, you should see:

```
🔍 Selected forms: ['Form 3A']
🔧 extractFieldsFromForms called with: {
  templateKeys: ['Form 3A', 'Form 3B', ... ],  
  selectedFormIds: ['Form 3A'],
  hasTemplates: true
}
📄 Processing Form 3A, content length: 1234
   Found 5 fields in Form 3A
✅ Total unique fields extracted: 5
📝 Extracted 5 dynamic fields: ['Firm Name', 'Address', ...']
```

### 4. **Expected Dynamic Fields for Form 3A:**
Based on our template, you should see these inputs appear:
- ✅ **Firm Name** (text input)
- ✅ **Address** (text input)
- ✅ **sole applicant / JV / Consortium** (text input)
- ✅ **insert a list with full name and address...** (textarea)

## 🔍 Debugging Checklist:

If you DON'T see the fields:

### A. Check Console for Errors
```
❌ No template found for form ID: "Form 3A"
   → Template doesn't exist in formTemplates.ts
   
❌ Found 0 fields in Form 3A  
   → No placeholders in the template
   
❌ Total unique fields extracted: 0
   → Extraction failed completely
```

### B. Verify Template Has Placeholders
Open `src/data/formTemplates.ts` and check Form 3A:
- Should have `[Enter Firm Name]`
- Should have `[Enter Address]`
- Should have other `[...]` patterns

### C. Check State Management
In console:
```javascript
// Check if form is actually selected
console.log(selectedTechForms['Form 3A']); // Should be true
```

## 📸 What You Should See:

### Before Checking Form 3A:
```
┌─────────────────────────────────────────┐
│ Technical Forms, Annexures & Specs     │
├─────────────────────────────────────────┤
│ ☐ Form 3A - Letter of Technical...     │
│ ☐ Form 3B - Consultant / Firm Profile  │
│ ...                                     │
└─────────────────────────────────────────┘
```

### After Checking Form 3A:
```
┌─────────────────────────────────────────┐
│ Technical Forms, Annexures & Specs     │
├─────────────────────────────────────────┤
│ ☑️ Form 3A - Letter of Technical...     │
│ ☐ Form 3B - Consultant / Firm Profile  │
│ ...                                     │
└─────────────────────────────────────────┘

┌────────────────────────────────────────────┐
│  📝 Form-Specific Fields                   │
│  Fill in the details based on selected...│
├────────────────────────────────────────────┤
│  Firm Name: [________________]             │
│  Address:   [________________]             │
│  ...                                       │
└────────────────────────────────────────────┘
```

## 🐛 Common Issues:

### Issue 1: "DynamicFormFields" component not found
**Solution**: Make sure you've saved all file changes and restarted dev server

### Issue 2: Fields show but don't save values
**Check**: `handleDynamicFieldChange` function is defined and working

### Issue 3: generateDocument doesn't replace placeholders
**Check**: `fillFormFields` is being called in `getFormContent` function

## ✅ Success Criteria:

1. ✅ Console shows "Found X fields in Form 3A" (X > 0)
2. ✅ "Form-Specific Fields" card appears below checkboxes
3. ✅ Input fields match placeholders in template
4. ✅ Typing in fields updates the state
5. ✅ Generated document shows your entered values

## 🎯 Next Steps After Testing:

Once you confirm it works with Form 3A:
1. Test with multiple forms checked (Form 3A + Form 3B)
2. Verify no duplicate fields appear
3. Test the final document generation
4. Remove `console.log` statements for production
