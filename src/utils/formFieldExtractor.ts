/**
 * Form Field Extractor
 * Extracts dynamic input fields from form templates
 */

export interface FormField {
    placeholder: string;  // e.g., "[Enter Firm Name]"
    fieldKey: string;      // e.g., "firm_name"
    label: string;         // e.g., "Firm Name"
    fieldType: 'text' | 'textarea' | 'date' | 'number';
}

/**
 * Extract all [Enter ...] placeholders from a form template
 */
export function extractFormFields(formContent: string): FormField[] {
    const fields: FormField[] = [];
    const seen = new Set<string>();

    // 1. Regular placeholders like [Enter Firm Name]
    const squareRegex = /\[([^\]]+)\]/g;
    // 2. Brace placeholders like {{Project_Title}}
    const braceRegex = /{{([^}]+)}}/g;

    const processMatch = (match: string, innerText: string) => {
        const fullPlaceholder = match;

        // Skip if already seen
        if (seen.has(fullPlaceholder)) return;
        seen.add(fullPlaceholder);

        // Generate field key (lowercase, underscores)
        const fieldKey = innerText
            .toLowerCase()
            .replace(/^enter\s+/i, '')
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/^_|_$/g, '');

        // Generate clean label
        let label = innerText;
        if (label.startsWith('Enter ')) {
            label = label.substring(6);
        }
        // Clean up underscores for display
        label = label.replace(/_/g, ' ');

        // Determine field type
        let fieldType: 'text' | 'textarea' | 'date' | 'number' = 'text';

        const lowerLabel = label.toLowerCase();
        if (lowerLabel.includes('date')) {
            fieldType = 'date';
        } else if (
            lowerLabel.includes('description') ||
            lowerLabel.includes('narrative') ||
            lowerLabel.includes('services') ||
            lowerLabel.includes('comment') ||
            lowerLabel.includes('details')
        ) {
            fieldType = 'textarea';
        } else if (
            lowerLabel.includes('amount') ||
            lowerLabel.includes('cost') ||
            lowerLabel.includes('turnover') ||
            lowerLabel.includes('bg no')
        ) {
            fieldType = 'number';
        }

        fields.push({
            placeholder: fullPlaceholder,
            fieldKey,
            label,
            fieldType
        });
    };

    let match;
    while ((match = squareRegex.exec(formContent)) !== null) {
        processMatch(match[0], match[1]);
    }

    while ((match = braceRegex.exec(formContent)) !== null) {
        processMatch(match[0], match[1]);
    }

    return fields;
}


/**
 * Replace placeholders in form content with actual values
 */
export function fillFormFields(
    formContent: string,
    fieldValues: Record<string, string>
): string {
    let result = formContent;

    Object.entries(fieldValues).forEach(([fieldKey, value]) => {
        // Find the original placeholder for this field key
        const placeholderRegex = /\[[^\]]+\]/g;
        const placeholders = formContent.match(placeholderRegex) || [];

        for (const placeholder of placeholders) {
            const innerText = placeholder.slice(1, -1);
            const generatedKey = innerText
                .toLowerCase()
                .replace(/^enter\s+/i, '')
                .replace(/[^a-z0-9]+/g, '_')
                .replace(/^_|_$/g, '');

            if (generatedKey === fieldKey && value) {
                // Replace all occurrences of this placeholder
                result = result.split(placeholder).join(value);
            }
        }
    });

    return result;
}

/**
 * Get all unique fields from multiple forms
 */
export function extractFieldsFromForms(
    formTemplates: Record<string, string>,
    selectedFormIds: string[]
): FormField[] {
    const allFields: FormField[] = [];
    const seenKeys = new Set<string>();

    console.log('🔧 extractFieldsFromForms called with:', {
        templateKeys: Object.keys(formTemplates),
        selectedFormIds,
        hasTemplates: !!formTemplates
    });

    selectedFormIds.forEach(formId => {
        const formContent = formTemplates[formId];
        if (!formContent) {
            console.warn(`⚠️ No template found for form ID: "${formId}"`);
            return;
        }

        console.log(`📄 Processing ${formId}, content length: ${formContent.length}`);
        const fields = extractFormFields(formContent);
        console.log(`   Found ${fields.length} fields in ${formId}`);

        fields.forEach(field => {
            if (!seenKeys.has(field.fieldKey)) {
                seenKeys.add(field.fieldKey);
                allFields.push(field);
            }
        });
    });

    console.log(`✅ Total unique fields extracted: ${allFields.length}`);
    return allFields;
}
