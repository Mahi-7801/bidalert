# Regex Pattern Improvements - Comprehensive Fix

## Issues Identified

The current regex patterns are:
1. **Too greedy** - Matching partial words like "gnation" instead of full registration numbers
2. **Not validating** - Accepting single characters like "s" or "to" as valid data
3. **Missing context** - Not considering surrounding text to validate matches

## Solution: Enhanced Regex with Validation

### Key Improvements

1. **Minimum Length Validation** - Reject matches shorter than expected
2. **Context-Aware Patterns** - Look for keywords near the data
3. **Format Validation** - Check if extracted data matches expected format
4. **Better Fallback Logic** - Use "Not found" instead of partial matches

### Implementation Strategy

For each document type, add:
- **Length validation**: `if len(match) >= min_length`
- **Format validation**: Check against expected patterns
- **Quality check**: Reject if looks like partial word
- **Better fallback**: "Not found in document" instead of placeholders

### Example: ESI Registration Number

**Current (Bad)**:
```python
esi_match = re.search(r'(?:ESI|ESIC)[\s\-:]*([A-Z0-9\-]+)', matched_content, re.IGNORECASE)
# Matches "gnation" from "designation"
```

**Improved (Good)**:
```python
# Try multiple specific patterns
esi_patterns = [
    r'(?:ESI|ESIC)[\s\-:#]*([A-Z0-9]{8,20})',  # ESI: ABC12345678
    r'(?:registration|reg)[\s\-:#]*(?:no|number|#)?[\s\-:]*([A-Z0-9]{8,20})',  # Registration No: 12345678
]

esi_number = None
for pattern in esi_patterns:
    match = re.search(pattern, matched_content, re.IGNORECASE)
    if match:
        potential = match.group(1).strip()
        # Validate: must be at least 8 chars and not a common word
        if len(potential) >= 8 and not potential.lower() in ['designation', 'registration', 'information']:
            esi_number = potential
            break

# Use "Not found" if no valid match
result = esi_number if esi_number else "Not found in document"
```

## Files to Update

All extraction sections in `backend_api.py` need similar improvements:
- ESI Registration (line ~3680)
- GST Certificate (line ~3700)
- PAN Card (line ~3715)
- Turnover Certificate (line ~3730)
- EPFO Registration (line ~3747)
- Labour License (line ~3761)
- EMD Receipt (line ~3773) - Already improved ✅
- Tender Fee Receipt (line ~3839)
- Cancelled Cheque (line ~3853)
- Work Orders (line ~3867)
- IT Returns (line ~3881)
- Aadhar Card (line ~3895)
- Company Details (line ~3909) - Partially improved ✅

## Quick Fix Approach

Instead of fixing each pattern individually (which would take many edits), I'll:

1. **Add a validation helper function** at the top
2. **Update each extraction** to use the validator
3. **Set minimum lengths** for each field type

This ensures consistency across all document types.

## Status

⚠️ **NEEDS IMPLEMENTATION**

The patterns need to be updated with proper validation to avoid partial matches.

---

**Priority:** HIGH  
**Impact:** All document types affected  
**Estimated Time:** 15-20 minutes to implement properly
